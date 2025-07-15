# Use the official Playwright image with Node.js 20
FROM mcr.microsoft.com/playwright:v1.54.1-focal

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json (if available)
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy prisma schema first (for better Docker layer caching)
COPY prisma ./prisma/

# Generate Prisma client
RUN npm run db:generate

# Copy the rest of the application code
COPY . .

# Install Playwright browsers
RUN npx playwright install --with-deps

# Set environment variables
ENV CI=true
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
ENV NODE_ENV=production

# Create directories for database, reports and results
RUN mkdir -p test-results playwright-report

# Create non-root user for security
RUN groupadd -r playwright && \
    useradd -r -g playwright playwright && \
    chown -R playwright:playwright /app

# Switch to non-root user
USER playwright

# Create a startup script
RUN echo '#!/bin/bash' > /app/start-tests.sh && \
    echo 'echo "Initializing database..."' >> /app/start-tests.sh && \
    echo 'npm run init:db' >> /app/start-tests.sh && \
    echo 'echo "Running tests..."' >> /app/start-tests.sh && \
    echo 'npm test' >> /app/start-tests.sh && \
    chmod +x /app/start-tests.sh

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD npx playwright --version || exit 1

# Default command to initialize DB and run tests
CMD ["/app/start-tests.sh"]