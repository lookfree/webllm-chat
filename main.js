// main.js
import * as webllm from "https://esm.run/@mlc-ai/web-llm";

// DOM元素
const modelSelect = document.getElementById('model-select');
const loadBtn = document.getElementById('load-btn');
const progressSection = document.getElementById('progress-section');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const clearCacheBtn = document.getElementById('clear-cache-btn');
const cacheSizeSpan = document.getElementById('cache-size');

// 全局变量
let engine = null;
let isGenerating = false;

// 检查WebGPU支持
async function checkWebGPUSupport() {
    if (!navigator.gpu) {
        alert('你的浏览器不支持WebGPU。请使用Chrome 113+、Edge 113+、Firefox 141+(Windows)或Safari 26+ beta。');
        return false;
    }

    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
        alert('未找到可用的GPU适配器。请检查你的显卡驱动是否正常。');
        return false;
    }

    return true;
}

// 加载模型
async function loadModel() {
    if (!await checkWebGPUSupport()) return;

    const selectedModel = modelSelect.value;

    loadBtn.disabled = true;
    loadBtn.textContent = '加载中...';
    progressSection.style.display = 'block';

    try {
        // 创建引擎并加载模型
        engine = await webllm.CreateMLCEngine(selectedModel, {
            initProgressCallback: (progress) => {
                // 更新进度条
                const percent = Math.round(progress.progress * 100);
                progressFill.style.width = `${percent}%`;
                progressText.textContent = progress.text || `加载中... ${percent}%`;
            }
        });

        // 加载完成
        progressText.textContent = '模型加载完成！';
        progressFill.style.width = '100%';

        // 启用聊天输入
        userInput.disabled = false;
        sendBtn.disabled = false;
        userInput.placeholder = '输入消息开始聊天...';
        userInput.focus();

        // 添加系统消息
        addMessage('system', `模型 ${selectedModel} 已加载完成，可以开始聊天了！`);

        loadBtn.textContent = '重新加载';
        loadBtn.disabled = false;

    } catch (error) {
        console.error('模型加载失败:', error);
        progressText.textContent = `加载失败: ${error.message}`;
        progressFill.style.backgroundColor = '#ff4444';
        loadBtn.textContent = '重试';
        loadBtn.disabled = false;
    }
}

// 添加消息到聊天界面
function addMessage(role, content) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;

    const contentP = document.createElement('p');
    contentP.textContent = content;
    messageDiv.appendChild(contentP);

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return contentP;
}

// 发送消息
async function sendMessage(e) {
    e.preventDefault();

    if (!engine || isGenerating) return;

    const message = userInput.value.trim();
    if (!message) return;

    // 清空输入框
    userInput.value = '';

    // 添加用户消息
    addMessage('user', message);

    // 添加AI消息占位符
    const aiMessageP = addMessage('assistant', '');

    isGenerating = true;
    sendBtn.disabled = true;

    try {
        // 构建消息历史
        const messages = [
            {
                role: "system",
                content: "你是一个友好、有帮助的AI助手。请用中文回答用户的问题，回答要简洁明了。"
            },
            { role: "user", content: message }
        ];

        // 流式生成回复
        const chunks = await engine.chat.completions.create({
            messages,
            stream: true,
            temperature: 0.7,
            max_tokens: 1024,
        });

        let reply = '';
        for await (const chunk of chunks) {
            const delta = chunk.choices[0]?.delta?.content || '';
            reply += delta;
            aiMessageP.textContent = reply;
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }

        if (!reply) {
            aiMessageP.textContent = '(AI没有生成回复)';
        }

    } catch (error) {
        console.error('生成回复失败:', error);
        aiMessageP.textContent = `生成失败: ${error.message}`;
        aiMessageP.style.color = '#ff4444';
    }

    isGenerating = false;
    sendBtn.disabled = false;
    userInput.focus();
}

// 获取缓存大小
async function updateCacheSize() {
    try {
        const cacheNames = await caches.keys();
        let totalSize = 0;

        for (const name of cacheNames) {
            const cache = await caches.open(name);
            const keys = await cache.keys();

            for (const request of keys) {
                const response = await cache.match(request);
                if (response) {
                    const blob = await response.clone().blob();
                    totalSize += blob.size;
                }
            }
        }

        if (totalSize === 0) {
            cacheSizeSpan.textContent = '无缓存';
        } else if (totalSize < 1024 * 1024) {
            cacheSizeSpan.textContent = `${(totalSize / 1024).toFixed(1)} KB`;
        } else if (totalSize < 1024 * 1024 * 1024) {
            cacheSizeSpan.textContent = `${(totalSize / 1024 / 1024).toFixed(1)} MB`;
        } else {
            cacheSizeSpan.textContent = `${(totalSize / 1024 / 1024 / 1024).toFixed(2)} GB`;
        }
    } catch (error) {
        console.error('获取缓存大小失败:', error);
        cacheSizeSpan.textContent = '无法获取';
    }
}

// 清除缓存
async function clearCache() {
    if (!confirm('确定要清除所有模型缓存吗？下次使用需要重新下载模型。')) {
        return;
    }

    clearCacheBtn.disabled = true;
    clearCacheBtn.textContent = '清除中...';

    try {
        const cacheNames = await caches.keys();

        for (const name of cacheNames) {
            await caches.delete(name);
        }

        // 重置引擎
        engine = null;
        userInput.disabled = true;
        sendBtn.disabled = true;
        userInput.placeholder = '输入消息...';
        loadBtn.textContent = '加载模型';
        progressSection.style.display = 'none';
        progressFill.style.width = '0%';

        addMessage('system', '模型缓存已清除。如需使用，请重新加载模型。');

        await updateCacheSize();

    } catch (error) {
        console.error('清除缓存失败:', error);
        alert('清除缓存失败: ' + error.message);
    }

    clearCacheBtn.disabled = false;
    clearCacheBtn.textContent = '清除模型缓存';
}

// 事件绑定
loadBtn.addEventListener('click', loadModel);
chatForm.addEventListener('submit', sendMessage);
clearCacheBtn.addEventListener('click', clearCache);

// 页面加载时检查WebGPU并更新缓存大小
window.addEventListener('load', async () => {
    const supported = await checkWebGPUSupport();
    if (supported) {
        console.log('WebGPU is supported!');
    }
    await updateCacheSize();
});
