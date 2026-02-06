#!/bin/sh
# Deployment script for weather app

API_KEY="1a1ec55b0af24ad37669376f3660efce"

echo "Creating namespace..."
kubectl apply -f ./k8s/a01_namespace.yaml

echo "Creating secret with API key..."
kubectl create secret generic weather --from-literal='api-key='"$API_KEY" -n cst8918 --dry-run=client -o yaml | kubectl apply -f -

echo "Deploying application..."
kubectl apply -f ./k8s/a01_deployment.yaml

echo "Creating service..."
kubectl apply -f ./k8s/a01_service.yaml

echo ""
echo "Deployment complete! Check status with:"
echo "  kubectl get pods -n cst8918"
echo "  kubectl get services -n cst8918"
echo "  kubectl get namespaces"
