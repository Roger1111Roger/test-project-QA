# Use the official Playwright image with Node.js 20
FROM mcr.microsoft.com/playwright:v1.54.1-focal

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json (if available)
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy the rest of the application code
COPY . .

# Generate Prisma client
RUN npm run db:generate

# Install Playwright browsers (if not already in base image)
RUN npx playwright install

# Set environment variables
ENV CI=true
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
ENV NODE_ENV=production

# Create reports and results directories
RUN mkdir -p test-results playwright-report

# Create non-root user for security
RUN groupadd -r playwright && useradd -r -g playwright playwright
RUN chown -R playwright:playwright /app
USER playwright

# Default command to run tests
CMD ["npm", "test"]