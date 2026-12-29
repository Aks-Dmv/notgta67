import {defineConfig,devices} from '@playwright/test';
const baseURL=process.env.GAME_URL || 'http://127.0.0.1:4173';
export default defineConfig({
  testDir:'e2e', workers:2, retries:0, forbidOnly:true,
  use:{baseURL,screenshot:'only-on-failure',trace:'retain-on-failure'},
  webServer:process.env.GAME_URL?undefined:{
    command:process.env.STAGED?"python3 e2e/serve.py dist":"python3 e2e/serve.py",url:baseURL,stderr:'ignore'
  },
  projects:['chromium','webkit'].flatMap(browserName=>[
    {name:browserName+' keyboard',use:{browserName}},
    {name:browserName+' phone',use:{...devices['iPhone 13'],browserName}}
  ])
});
