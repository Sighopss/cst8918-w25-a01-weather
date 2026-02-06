# Pulumi Up Command Documentation

## Overview

The `pulumi up` command is the core operation for deploying and managing cloud infrastructure with Pulumi. It creates or updates resources in a stack by comparing the desired state (defined in your code) with the current state and applying the necessary changes.

**Source:** [Pulumi Official Documentation](https://www.pulumi.com/docs/iac/cli/commands/pulumi_up/)

## How Pulumi Up Works

When you run `pulumi up`, Pulumi follows this workflow:

1. **Program Execution**: Runs your Pulumi program (TypeScript, Python, Go, etc.) to determine the desired state of your infrastructure
2. **Resource Graph**: Observes all resource allocations to produce a complete resource graph
3. **State Comparison**: Compares the desired goal state against the existing state in the stack
4. **Operation Planning**: Determines what create, read, update, and/or delete operations are needed
5. **Minimal Disruption**: Applies changes in the most minimally disruptive way possible
6. **State Snapshot**: Records a full transactional snapshot of the stack's new state for future incremental updates

## Basic Usage

```bash
# Preview and deploy changes
pulumi up

# Automatically approve without preview confirmation
pulumi up --yes

# Deploy from a specific directory
pulumi up -C /path/to/project

# Deploy with custom configuration
pulumi up -c key=value
```

## Common Options

- `--yes` or `-y`: Automatically approve and perform the update after previewing
- `--skip-preview` or `-f`: Skip the preview step and deploy immediately
- `--stack` or `-s`: Specify which stack to operate on
- `--refresh`: Refresh the state before updating
- `--parallel` or `-p`: Control how many operations run in parallel (default: 16)
- `--diff`: Display operations as a rich diff showing changes
- `--target`: Update only specific resources (with URN)
- `--exclude`: Exclude specific resources from the update

## Example Workflow for This Project

For the weather app infrastructure deployment:

```bash
# Navigate to infrastructure directory
cd infrastructure

# Preview changes before deploying
pulumi preview

# Deploy all infrastructure changes
pulumi up

# Or deploy with automatic approval
pulumi up --yes
```

## What Gets Deployed

Based on `infrastructure/index.ts`, running `pulumi up` will:

1. **Resource Group**: Creates `{prefix}-weather-rg` in canadacentral
2. **Redis Cache**: Provisions Azure Cache for Redis with:
   - Basic SKU, family C, capacity 0
   - TLS 1.2 with non-SSL port enabled
   - allkeys-lru eviction policy
3. **Container Registry**: Creates `{prefix}weatheracr` for Docker images
4. **Container Instance**: Deploys the weather app container with:
   - Image: `weather-app:v0.3.0`
   - Environment variables: `WEATHER_API_KEY`, `REDIS_URL`, `NODE_ENV`
   - Public IP with port 3000 exposed

## Expected Output

When running `pulumi up`, you'll see:

```
Previewing update (pulumi):
     Type                                     Name                           Plan       
 +   pulumi:pulumi:Stack                      weather-app-infrastructure     create     
 +   ├─ azure-native:resources:ResourceGroup  kutt0011v2-rg                  create     
 +   ├─ azure-native:cache:Redis              kutt0011v2-redis               create     
 +   ├─ azure-native:containerregistry:Registry kutt0011v2-acr              create     
 +   └─ azure-native:containerinstance:ContainerGroup kutt0011v2-aci        create     

Resources:
    + 5 to create

Do you want to perform this update? yes
Updating (pulumi):
     Type                                     Name                           Status      
 +   pulumi:pulumi:Stack                      weather-app-infrastructure     created     
 +   ├─ azure-native:resources:ResourceGroup  kutt0011v2-rg                  created     
 +   ├─ azure-native:cache:Redis              kutt0011v2-redis               created     
 +   ├─ azure-native:containerregistry:Registry kutt0011v2-acr              created     
 +   └─ azure-native:containerinstance:ContainerGroup kutt0011v2-aci        created     

Outputs:
    containerGroupFqdn: "http://xxx.canadacentral.azurecontainer.io:3000"
    redisHostName: "kutt0011v2-weather-cache.redis.cache.windows.net"
    registryLoginServer: "kutt0011v2weatheracr.azurecr.io"
    resourceGroupName: "kutt0011v2-weather-rg"

Resources:
    + 5 created

Duration: 3m45s
```

## Verification Steps

After `pulumi up` completes successfully:

1. **Check Stack Outputs**:
   ```bash
   pulumi stack output
   ```

2. **Verify Container is Running**:
   ```bash
   pulumi stack output containerGroupFqdn
   # Visit the URL in your browser
   ```

3. **Check Redis Connection**:
   ```bash
   pulumi stack output redisHostName
   ```

## Troubleshooting

### Passphrase Required
If you see "passphrase must be set", either:
- Enter the passphrase interactively when prompted
- Set environment variable: `$env:PULUMI_CONFIG_PASSPHRASE="your-passphrase"`

### Configuration Errors
Check your configuration with:
```bash
pulumi config
```

Ensure required values are set:
- `prefixName`: Your unique prefix (e.g., kutt0011v2)
- `weatherApiKey`: OpenWeather API key (stored as secret)
- `imageTag`: Container image version (e.g., v0.3.0)

## References

- [Official Pulumi Up Documentation](https://www.pulumi.com/docs/iac/cli/commands/pulumi_up/)
- [How Pulumi Works](https://www.pulumi.com/docs/intro/concepts/how-pulumi-works/)
- [Pulumi CLI Overview](https://www.pulumi.com/docs/cli)

---

**Content was rephrased for compliance with licensing restrictions**
