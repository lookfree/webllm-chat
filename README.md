# WebLLM 本地 AI 聊天

基于 [WebLLM](https://webllm.mlc.ai/) 的本地 AI 聊天应用，模型完全在浏览器中运行，数据不离开你的设备。

## 特性

- **完全本地运行** - 使用 WebGPU 加速，无需服务器
- **隐私安全** - 所有数据都在本地处理，不上传任何信息
- **离线可用** - 模型下载后可离线使用
- **流式输出** - 实时显示 AI 生成的回复
- **多模型支持** - 支持 SmolLM2、Llama 3.2、Phi 3.5 等模型

## 支持的模型

| 模型 | 大小 | 说明 |
|------|------|------|
| SmolLM2 360M | ~200MB | 轻量级，加载快 |
| Llama 3.2 1B | ~600MB | 均衡选择 |
| Llama 3.2 3B | ~1.8GB | 效果更好，需要更多显存 |
| Phi 3.5 Mini | ~2GB | 微软出品，推理能力强 |

## 浏览器要求

- Chrome 113+
- Edge 113+
- Firefox 141+ (Windows)
- Safari 26+ beta

需要支持 WebGPU 的浏览器和 GPU。

## 快速开始

### 方法一：本地运行

```bash
# 克隆仓库
git clone https://github.com/lookfree/webllm-chat.git
cd webllm-chat

# 启动本地服务器（选择以下任一方式）

# Python
python -m http.server 8080

# Node.js
npx serve .

# 然后访问 http://localhost:8080
```

### 方法二：在线体验

你也可以直接部署到 GitHub Pages、Vercel 或 Netlify 等静态托管服务。

## 使用说明

1. 打开页面后，从下拉菜单选择一个模型
2. 点击「加载模型」按钮
3. 首次加载需要下载模型文件，请耐心等待
4. 模型加载完成后，在输入框中输入消息开始聊天

## 项目结构

```
webllm-chat/
├── index.html    # 页面结构
├── main.js       # 核心逻辑
├── style.css     # 样式文件
└── README.md     # 说明文档
```

## 技术栈

- [WebLLM](https://webllm.mlc.ai/) - 浏览器端 LLM 推理引擎
- [WebGPU](https://www.w3.org/TR/webgpu/) - GPU 加速 API
- 原生 HTML/CSS/JavaScript

## 注意事项

- 首次加载模型需要下载较大的模型文件
- 模型会缓存到浏览器的 Cache Storage，后续加载会快很多
- 大模型（3B+）需要较好的 GPU 和足够的显存
- 低端设备建议使用 SmolLM2 360M 模型

## 参考资料

- [WebLLM 官方文档](https://webllm.mlc.ai/docs/)
- [WebGPU 浏览器支持情况](https://caniuse.com/webgpu)
- [web.dev - Build a chatbot with WebLLM](https://web.dev/articles/ai-chatbot-webllm)

## License

MIT
