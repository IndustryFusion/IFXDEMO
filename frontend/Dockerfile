# Use the official lightweight Node.js 16 image.
# https://hub.docker.com/_/node
FROM node:20-alpine

# Create and change to the app directory.
WORKDIR /usr/src/app

# Copy application dependency manifests to the container image.
# A wildcard is used to ensure both package.json AND package-lock.json are copied.
# Copying this separately prevents re-running npm install on every code change.
COPY package*.json ./

# Install production dependencies.
RUN npm install

# Copy local code to the container image.
COPY . .

# Open the desired port
EXPOSE 3008

# Define a build argument with a default value "dev"
ARG ENV=dev

# Set environment variable
ENV NODE_ENV=$ENV

# Conditionally run commands based on the ENV argument
RUN if [ "$ENV" = "prod" ]; then \
    npm run build; \
    fi

CMD ["/bin/sh", "-c", "if [ \"$NODE_ENV\" = \"prod\" ]; then npm start; else npm run dev; fi"]
