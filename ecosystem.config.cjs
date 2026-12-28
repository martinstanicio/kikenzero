module.exports = {
  apps: [
    {
      name: "kikenzero",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 11700",
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      max_memory_restart: "1G",
      env: {
        NODE_ENV: "production",
        PORT: 11700,
      },
    },
  ],
};
