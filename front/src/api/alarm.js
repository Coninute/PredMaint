import request from '@/utils/request'

export const getAlarmList = () => {
    return request({
        url: '/alarm/list',
        method: 'get',
    })
}

export const getAlarmDetail = (id) => {
    return request({
      url: `/device/alarm/${id}`,
        method: 'get',
    })
}
