import { Navigate, useLocation } from 'react-router-dom';

/**
 * 保护路由组件
 * 如果用户已登录，则渲染子组件
 * 如果用户未登录，则重定向到登录页面
 */
const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const token = localStorage.getItem('token');

  // 只检查token是否存在
  if (!token) {
    // 重定向到登录页面，并记录当前URL以便登录后重定向回来
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
};

export default ProtectedRoute; 