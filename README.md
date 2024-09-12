[![Nigthly](https://github.com/IndustryFusion/IFXPlatform/actions/workflows/nightly.yaml/badge.svg)](https://github.com/IndustryFusion/IFXPlatform/actions/workflows/nightly.yaml)

# IFX Platform

The main platform for IFX user registration, account and user access management for IFX, IFX applications and home of Digital Product Passport creator.

## Features:

1. User Registration and Login.
2. User Dashboard of onboarding.
3. User Account Settings, User access management, ERP integration settings, Billing & Payments.
4. Digital Product Passport creator with different modes of import (UI, ERP, File).
5. General QR Code generator with customizable settings.
6. Help Center and Ticketing system user issues.

## Running the Project Locally

The project contains two microservices, backend and frontend build on nest.js and next.js respectively. Both services are interdependent and the backend project takes the .env file with multiple required configurations.

Go inside each project and use README.md for running the applications.

The frontend will be accessible at http://localhost:3008 after successful run.

## Running the Project using Docker.

**Build**

## Frontend

### Build the Frontend Docker Image

Navigate to the `frontend` directory and build the Docker image:

```bash
cd frontend
docker build -t ibn40/frontend:latest .
```

## Backend

### Build the Backend Docker Image

Navigate to the `backend` directory and build the Docker image:

```bash
cd backend
docker build -t ibn40/backend:latest .
```

**Run**

Make sure the .env variables are passed to the docker run command.

`docker run --env-file .env -p <actual-port-num>:<actual-port-num> ibn40/<image>:<tag>`
