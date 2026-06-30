// src/config/index.js
const env = import.meta.env.MODE || 'prod'
const EnConfig = {
    development: {
        baseApi: '/api',   // ← 保持相对路径，走 Vite 代理
        mockApi: 'https://apifoxmock.com/…'
    },
    test: {
        baseApi: '/api',   // 或者 test 环境也走 proxy
        mockApi: '…'
    },
    prod: {
        baseApi: '//future.com/api',
        mockApi: '…'
    }
}

export default {
    env,
    ...EnConfig[env],
    mock: false,   // 如果真要开启 mock，再改这里
}
