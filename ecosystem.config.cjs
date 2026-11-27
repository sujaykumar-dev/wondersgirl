/**
 * Wonders Girl — Flagship Botanical E-Commerce
 * PM2 Production Cluster Orchestration for Hostinger Cloud
 * 
 * Enforces zero-downtime clustering and a strict <250MB RAM footprint per worker.
 */

module.exports = {
  apps: [
    {
      name: 'wondersgirl-sanctuary',
      script: './.next/standalone/server.js',
      cwd: __dirname,
      instances: 2, // Cluster across CPU cores on Hostinger Cloud Startup
      exec_mode: 'cluster',
      watch: false,
      autorestart: true,
      max_restarts: 10,
      restart_delay: 2000,
      // Strict memory optimization: restart if worker leaks beyond 250MB
      max_memory_restart: '250M',
      listen_timeout: 10000,
      kill_timeout: 5000,
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        HOSTNAME: '0.0.0.0',
      },
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      merge_logs: true,
    },
  ],
};
