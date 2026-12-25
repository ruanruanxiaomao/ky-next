/* 从旧版 KY 课表（kySched_v1）导出的内置课表，作为新工程首次打开时的默认数据。 */
export const LEGACY_DEFAULT_SCHEDULE: unknown = {
  courses: [
    {
      id: 'c01',
      name: '物流创新实践',
      teacher: '程红莉',
      room: '知行楼0317',
      weekday: 1,
      periods: [1, 2],
      weeks: [[1, 16]],
      kind: '讲课',
      credit: 2,
      hours: 32,
      cls: '物流管理2401',
      code: 'LO GS4116-02'
    },
    {
      id: 'c02',
      name: '国际物流学',
      teacher: '汪岚',
      room: '知行楼0317',
      weekday: 1,
      periods: [3, 4],
      weeks: [
        [1, 11],
        [16, 16]
      ],
      kind: '讲课',
      credit: 2,
      hours: 32,
      cls: '物流管理2401',
      code: 'LO GS4138-01'
    },
    {
      id: 'c03',
      name: '国际物流学实验',
      teacher: '汪岚',
      room: '物流管理实验室2（5楼）',
      weekday: 1,
      periods: [3, 4],
      weeks: [[12, 15]],
      kind: '实验',
      credit: 1,
      hours: 16,
      cls: '物流管理2401',
      code: 'LO GS4108-01'
    },
    {
      id: 'c04',
      name: '配送中心运营管理',
      teacher: '谢超红',
      room: '知行楼0314',
      weekday: 1,
      periods: [5, 6],
      weeks: [[1, 16]],
      kind: '讲课',
      credit: 2,
      hours: 32,
      cls: '物流管理2401',
      code: 'LO GS4165-01'
    },
    {
      id: 'c05',
      name: '国际物流学',
      teacher: '汪岚',
      room: '知行楼0112',
      weekday: 2,
      periods: [1, 2],
      weeks: [
        [9, 11],
        [16, 16]
      ],
      kind: '讲课',
      credit: 2,
      hours: 32,
      cls: '物流管理2401',
      code: 'LO GS4138-01'
    },
    {
      id: 'c06',
      name: '国际物流学实验',
      teacher: '汪岚',
      room: '物流管理实验室2（5楼）',
      weekday: 2,
      periods: [1, 2],
      weeks: [[12, 15]],
      kind: '实验',
      credit: 1,
      hours: 16,
      cls: '物流管理2401',
      code: 'LO GS4108-01'
    },
    {
      id: 'c07',
      name: '智慧物流与现代供应链',
      teacher: '黄利玲',
      room: '知行楼0214',
      weekday: 2,
      periods: [3, 4],
      weeks: [[1, 16]],
      kind: '讲课',
      credit: 2,
      hours: 32,
      cls: '物流管理2401',
      code: 'LO GS4115-01'
    },
    {
      id: 'c08',
      name: '物流成本学',
      teacher: '钟琴',
      room: '知行楼0312',
      weekday: 2,
      periods: [5, 6],
      weeks: [[1, 16]],
      kind: '讲课',
      credit: 2,
      hours: 32,
      cls: '物流管理2401',
      code: 'LO GS3120-01'
    },
    {
      id: 'c09',
      name: '管理信息系统实验',
      teacher: '黄键',
      room: '会计及账务管理实验室（6楼）',
      weekday: 3,
      periods: [1, 2],
      weeks: [[9, 16]],
      kind: '实验',
      credit: 1,
      hours: 16,
      cls: '物流管理2401',
      code: 'LO GS4132-01'
    },
    {
      id: 'c10',
      name: '配送中心运营管理实验',
      teacher: '谢超红',
      room: '物流管理实验室2（5楼）',
      weekday: 3,
      periods: [3, 4],
      weeks: [[2, 16]],
      kind: '实验',
      credit: 1,
      hours: 16,
      cls: '物流管理2401',
      code: 'LO GS4106-01',
      parity: '双'
    },
    {
      id: 'c11',
      name: '数智化仓储管理实验',
      teacher: '单初',
      room: '物流管理实验室2（5楼）',
      weekday: 4,
      periods: [3, 4],
      weeks: [[9, 16]],
      kind: '实验',
      credit: 1,
      hours: 16,
      cls: '物流管理2401',
      code: 'LO GS4112-01'
    },
    {
      id: 'c12',
      name: '管理信息系统',
      teacher: '黄键',
      room: '知行楼0314',
      weekday: 5,
      periods: [1, 2],
      weeks: [[1, 16]],
      kind: '讲课',
      credit: 2,
      hours: 32,
      cls: '物流管理2401',
      code: 'LO GS3139-01'
    },
    {
      id: 'c13',
      name: '数智化仓储管理',
      teacher: '单初',
      room: '敏行楼B504',
      weekday: 5,
      periods: [3, 4],
      weeks: [
        [1, 6],
        [8, 16]
      ],
      kind: '讲课',
      credit: 2,
      hours: 32,
      cls: '物流管理2401',
      code: 'LO GS4111-01',
      overrides: [{ week: 7, room: '躬行楼A（原机械楼）0202' }]
    }
  ],
  practice: [
    {
      id: 'p1',
      name: '物流专业认知实习',
      teacher: '谭勇',
      week: 17,
      weeks: 1,
      kind: '实践'
    },
    {
      id: 'p2',
      name: '配送中心运营管理课程设计',
      teacher: '谢超红',
      week: 19,
      weeks: 1,
      kind: '实践'
    }
  ],
  periods: [
    { n: 1, start: '08:00', end: '08:45' },
    { n: 2, start: '09:00', end: '09:40' },
    { n: 3, start: '10:10', end: '10:55' },
    { n: 4, start: '11:05', end: '11:50' },
    { n: 5, start: '14:00', end: '14:45' },
    { n: 6, start: '14:55', end: '15:40' },
    { n: 7, start: '16:00', end: '16:45' },
    { n: 8, start: '16:55', end: '17:40' },
    { n: 9, start: '18:15', end: '19:00' },
    { n: 10, start: '19:10', end: '19:55' },
    { n: 11, start: '20:05', end: '20:50' }
  ],
  week1Monday: '2026-09-07',
  weekOffset: 0,
  semester: '2026-2027学年第1学期'
}
