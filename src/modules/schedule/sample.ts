import type { Course, WeekRange } from './model'

export function sampleCourses(): Course[] {
  return [
    {
      id: 'sample-1',
      name: '高等数学',
      weekday: 1,
      periods: [1, 2, 3],
      weeks: [[1, 18] as WeekRange],
      room: '教三 201',
      teacher: '李老师',
      type: '讲课'
    },
    {
      id: 'sample-2',
      name: '大学英语',
      weekday: 2,
      periods: [3, 4],
      weeks: [[1, 18] as WeekRange],
      room: '外语楼 105',
      teacher: '王老师',
      type: '讲课'
    },
    {
      id: 'sample-3',
      name: '数据结构',
      weekday: 3,
      periods: [5, 6, 7],
      weeks: [[1, 16] as WeekRange],
      room: '机房 B302',
      teacher: '陈老师',
      type: '上机'
    },
    {
      id: 'sample-4',
      name: '马克思主义基本原理',
      weekday: 5,
      periods: [3, 4],
      weeks: [[1, 18] as WeekRange],
      room: '文科楼 401',
      teacher: '赵老师',
      type: '讲课'
    }
  ]
}
