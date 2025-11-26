# Use Node.js official image
FROM node:20
# Set working directory
WORKDIR /app
# Copy package.json and package-lock.json
COPY package*.json ./
# Install dependencies
RUN npm install
# Copy the rest of the app
COPY . .
# Copy certs inside container
COPY certs /app/certs
# Expose port for React dev server
EXPOSE 3000
# Set environment variables for HTTPS
ENV HTTPS=true
ENV SSL_CRT_FILE=/app/certs/full.pem
ENV SSL_KEY_FILE=/app/certs/privkey.pem
ENV PORT=3000
# Run React development server
CMD ["npm", "run", "dev"]