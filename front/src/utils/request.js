import axios from 'axios';
import { message } from 'antd';

const request = axios.create({
    baseURL: 'http://localhost:8080',
    timeout: 5000
});

// 请求拦截器
request.interceptors.request.use(
    config => {
        // 在发送请求之前做些什么，例如添加 token
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        console.log('请求已发送:', config);
        return config;
    },
    error => {
        // 对请求错误做些什么
        console.error('请求错误:', error);
        return Promise.reject(error);
    }
);

// 响应拦截器
request.interceptors.response.use(
    response => {
        // 对响应数据做点什么
        console.log('收到响应:', response);
        const res = response.data;
        if (res.code !== 0 && res.code !== 200) {
            console.error('业务错误:', res.message || 'Error');
            message.error(res.message || 'Error');
            return Promise.reject(new Error(res.message || 'Error'));
        }
        return res;
    },
    error => {
        console.error('响应错误:', error);
        message.error(error.message || '服务器错误');
        return Promise.reject(error);
    }
);

export default request;
