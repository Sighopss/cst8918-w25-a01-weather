# Hybrid-H03 Setup Summary

## Current Status

Your code is already set up for the Hybrid-H03 assignment! Here's what's in place:

### ✅ Completed Items

1. **Redis Connection** (`app/data-access/redis-connection.ts`)
   - Redis client configured with environment variable support
   - Defaults to localhost:6379 for local development

2. **Weather Service Updated** (`app/api-services/open-weather-service.ts`)
   - Now uses Redis for caching instead of in-memory cache
   - Cache entries expire after 10 minutes automatically
   - Uses Redis `get` and `set` commands with PX option

3. **Infrastructure Code** (`infrastructure/index.ts`)
   - Azure Cache for Redis provisioned (Basic SKU)
   - Redis connection string constructed with access key
   - Environment variables configured for container:
     - `WEATHER_API_KEY` (using `requireSecret`)
     - `REDIS_URL` (connection string)
     - `NODE_ENV` (production)

4. **Dependencies**
   - `redis` package already installed in main package.json

## Next Steps to Complete the Assignment

### 1. Set the Secret API Key

In the `infrastructure` folder, run:

```sh
cd infrastructure
pulumi config set weatherApiKey YOUR_OPENWEATHER_API_KEY --secret
```

Replace `YOUR_OPENWEATHER_API_KEY` with your actual API key.

### 2. Verify Image Tag

Check that the image tag is set to v0.3.0:

```sh
pulumi config set imageTag "v0.3.0"
```

### 3. Install Infrastructure Dependencies

If you see TypeScript errors, reinstall dependencies:

```sh
cd infrastructure
npm install
```

### 4. Test Locally (Optional)

Before deploying to Azure, test locally:

**Terminal 1 - Start Redis:**
```sh
docker run -p 6379:6379 -it redis/redis-stack-server:latest
```

**Terminal 2 - Start App:**
```sh
cd ..
npm run dev
```

### 5. Deploy to Azure

From the `infrastructure` folder:

```sh
pulumi up
```

This will:
- Provision Azure Cache for Redis
- Update the container image to v0.3.0
- Deploy with encrypted secrets
- Configure Redis connection

The deployment takes about 10-12 minutes.

### 6. Take Screenshot

After successful deployment, take a screenshot of the terminal showing the `pulumi up` output and save it as `pulumi-output.png` in the project root.

### 7. Test the Deployment

Open the URL output by Pulumi in your browser to verify the application works.

### 8. Submit

- Commit all changes to the `hybrid-h03` branch
- Push to GitHub
- Submit the GitHub repo link in Brightspace

### 9. Clean Up

When done, destroy the resources to avoid charges:

```sh
pulumi destroy
```

## Architecture Overview

```
User Browser
    ↓
Azure Container Instance (weather-app)
    ↓
Azure Cache for Redis (caching weather data)
    ↓
OpenWeather API (external)
```

The app now uses Redis to cache API responses for 10 minutes, reducing API calls and improving performance.
