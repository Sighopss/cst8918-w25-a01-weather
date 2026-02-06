# Deployment script for weather app (PowerShell)

$API_KEY = "1a1ec55b0af24ad37669376f3660efce"

Write-Host "Creating namespace..."
kubectl apply -f .\k8s\a01_namespace.yaml

Write-Host "Creating secret with API key..."
kubectl create secret generic weather --from-literal='api-key=' + $API_KEY -n cst8918 --dry-run=client -o yaml | kubectl apply -f -

Write-Host "Deploying application..."
kubectl apply -f .\k8s\a01_deployment.yaml

Write-Host "Creating service..."
kubectl apply -f .\k8s\a01_service.yaml

Write-Host ""
Write-Host "Deployment complete! Check status with:"
Write-Host "  kubectl get pods -n cst8918"
Write-Host "  kubectl get services -n cst8918"
Write-Host "  kubectl get namespaces"
