# Use the official Node.js 20 image (or change to 18/16 if required).
FROM node:20-alpine

# Set the working directory inside the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json to leverage Docker caching
COPY package*.json ./

# Install dependencies (use --production for production builds)
ARG ENV=dev
RUN npm install;
RUN npm i sharp;
# Copy the rest of the application source code
COPY . .

# Expose the port your app runs on
EXPOSE 3008

# Run the build for production
RUN if [ "$ENV" = "prod" ]; then \
    npm run build; \
    fi

ENV ENV=$ENV

# Use the appropriate startup command based on the environment
CMD ["sh", "-c", "if [ \"$ENV\" = \"prod\" ]; then npm run start; else npm run dev; fi"]
