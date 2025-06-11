import request from '@/utils/request'

export const getDeviceList = () => {
  return request({
    url: '/device/list',
    method: 'get',
  })
}

export const getDeviceDetail = (id) => {
  return request({
    url: `/device/${id}`,
    method: 'get',
  })
}

