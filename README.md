# v0-binance

This is a [Next.js](https://nextjs.org) project bootstrapped with [v0](https://v0.app).

## Backend Note

`v0-binance` is the frontend only. The backend for this v0 project should be developed in Python.

- Use Python + FastAPI for backend APIs.
- Current backend directory: `/Users/xx0.space/Desktop/binance-bot/python-binance-bot`
- Dashboard system status data should come from the Python backend, not from a mock or a Next.js API route.

## 后端约定

这个 `v0` 前端项目配套后端统一使用 Python 开发，当前推荐技术栈是 `FastAPI`。

- `v0-binance` 只放前端页面和交互。
- 电脑信息、系统状态、交易接口等后端能力统一由 Python 服务提供。
- 默认后端地址为 `http://127.0.0.1:8000`。

## Built with v0

This repository is linked to a [v0](https://v0.app) project. You can continue developing by visiting the link below -- start new chats to make changes, and v0 will push commits directly to this repo. Every merge to `main` will automatically deploy.

[Continue working on v0 →](https://v0.app/chat/projects/prj_PZcmLANLMekd6LLsAbgKtyj5uLJ9)

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

Start the Python backend in another terminal:

```bash
cd ../python-binance-bot
python main.py
```

You can override the backend address with `.env.local`:

```bash
NEXT_PUBLIC_PYTHON_API_BASE_URL=http://127.0.0.1:8000
```

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Learn More

To learn more, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [v0 Documentation](https://v0.app/docs) - learn about v0 and how to use it.

<a href="https://v0.app/chat/api/kiro/clone/HideTheTime/v0-binance" alt="Open in Kiro"><img src="https://pdgvvgmkdvyeydso.public.blob.vercel-storage.com/open%20in%20kiro.svg?sanitize=true" /></a>
