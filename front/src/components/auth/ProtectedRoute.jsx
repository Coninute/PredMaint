import { Navigate, useLocation } from 'react-router-dom';

/**
 * 保护路由组件
 * 如果用户已登录且token未过期，则渲染子组件
 * 如果用户未登录或token已过期，则重定向到登录页面
 */
const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const token = localStorage.getItem('token');
  const expirationTime = localStorage.getItem('tokenExpiration');
  const currentTime = new Date().getTime();

  // 检查token是否存在且未过期
  if (!token || !expirationTime || currentTime >= parseInt(expirationTime)) {
    // token不存在或已过期，清除
    if (token) {
      localStorage.removeItem('token');
      localStorage.removeItem('tokenExpiration');
    }

    // 重定向到登录页面，并记录当前URL以便登录后重定向回来
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
};

export default ProtectedRoute; 