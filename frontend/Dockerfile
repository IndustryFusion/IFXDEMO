# Use the official Node.js 20 image (or change to 18/16 if required).
FROM node:20-alpine

# Set the working directory inside the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json to leverage Docker caching
COPY package*.json ./

# Install dependencies (use --production for production builds)
RUN npm install --legacy-peer-deps;
RUN npm i sharp --legacy-peer-deps
# Copy the rest of the application source code
COPY . .

# Expose the port your app runs on
EXPOSE 3008

# Set dev as the default environment
ARG ENV=dev

# Conditionally copy the correct environment file based on ENV
RUN if [ "$ENV" = "dev" ]; then \
    cp .env.development .env.local; \
  else \
    cp .env.production .env.local; \
  fi

# Run the build (always)
RUN npm run build

# Start the application (production start command)
CMD ["npm", "run", "start"]
