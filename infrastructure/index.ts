import * as pulumi from '@pulumi/pulumi'
import * as resources from '@pulumi/azure-native/resources'
import * as containerregistry from '@pulumi/azure-native/containerregistry'
import * as containerinstance from '@pulumi/azure-native/containerinstance'
import * as cache from '@pulumi/azure-native/cache'

// Get configuration values
const config = new pulumi.Config()
const prefixName = config.require('prefixName')
const imageTag = config.get('imageTag') || 'v0.3.0'

// Create a resource group
const resourceGroup = new resources.ResourceGroup(`${prefixName}-rg`, {
  resourceGroupName: `${prefixName}-weather-rg`,
  location: 'canadacentral'
})

// Create a managed Redis service
const redis = new cache.Redis(`${prefixName}-redis`, {
  name: `${prefixName}-weather-cache`,
  location: 'canadacentral',
  resourceGroupName: resourceGroup.name,
  enableNonSslPort: true,
  redisVersion: 'Latest',
  minimumTlsVersion: '1.2',
  redisConfiguration: {
    maxmemoryPolicy: 'allkeys-lru'
  },
  sku: {
    name: 'Basic',
    family: 'C',
    capacity: 0
  }
})

// Extract the auth creds from the deployed Redis service
const redisAccessKey = cache
  .listRedisKeysOutput({ name: redis.name, resourceGroupName: resourceGroup.name })
  .apply((keys: any) => keys.primaryKey)

// Construct the Redis connection string to be passed as an environment variable in the app container
const redisConnectionString = pulumi.interpolate`rediss://:${redisAccessKey}@${redis.hostName}:${redis.sslPort}`

// Create a container registry
const registry = new containerregistry.Registry(`${prefixName}-acr`, {
  registryName: `${prefixName}weatheracr`,
  location: 'canadacentral',
  resourceGroupName: resourceGroup.name,
  sku: {
    name: 'Basic'
  },
  adminUserEnabled: true
})

// Get registry credentials
const registryCredentials = containerregistry.listRegistryCredentialsOutput({
  registryName: registry.name,
  resourceGroupName: resourceGroup.name
})

// Create container group
const containerGroup = new containerinstance.ContainerGroup(`${prefixName}-aci`, {
  containerGroupName: `${prefixName}-weather-aci`,
  location: 'canadacentral',
  resourceGroupName: resourceGroup.name,
  osType: 'Linux',
  restartPolicy: 'Always',
  imageRegistryCredentials: [{
    server: registry.loginServer,
    username: registryCredentials.apply((creds: any) => creds.username!),
    password: registryCredentials.apply((creds: any) => creds.passwords![0].value!)
  }],
  containers: [{
    name: 'weather-app',
    image: pulumi.interpolate`${registry.loginServer}/weather-app:${imageTag}`,
    resources: {
      requests: {
        cpu: 1,
        memoryInGB: 1
      }
    },
    ports: [{
      port: 3000,
      protocol: 'TCP'
    }],
    environmentVariables: [
      {
        name: 'NODE_ENV',
        value: 'production'
      },
      {
        name: 'WEATHER_API_KEY',
        value: config.requireSecret('weatherApiKey')
      },
      {
        name: 'REDIS_URL',
        value: redisConnectionString
      }
    ]
  }],
  ipAddress: {
    type: 'Public',
    ports: [{
      port: 3000,
      protocol: 'TCP'
    }]
  }
})

// Export important values
export const resourceGroupName = resourceGroup.name
export const registryLoginServer = registry.loginServer
export const containerGroupFqdn = containerGroup.ipAddress.apply((ip: any) => `http://${ip?.fqdn}:3000`)
export const redisHostName = redis.hostName