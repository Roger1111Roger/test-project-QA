# Use the official Playwright image with Node.js 20
FROM mcr.microsoft.com/playwright:latest

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json (if available)
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy the rest of the application code
COPY . .

# Generate Prisma client (only if necessary)
RUN npm run db:generate

# Install Playwright browsers only if not already installed
RUN [ -d "/ms-playwright" ] || npx playwright install

# Set environment variables
ENV CI=true
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
ENV NODE_ENV=production

# Create reports and results directories and add a non-root user
RUN groupadd -r playwright && \
    useradd -r -g playwright playwright && \
    mkdir -p test-results playwright-report && \
    chown -R playwright:playwright /app

# Switch to non-root user for security
USER playwright

# Default command to run tests
CMD ["npm", "test"]
