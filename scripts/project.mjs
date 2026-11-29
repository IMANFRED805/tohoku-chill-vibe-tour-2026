export const schema = {
  "1": [
    [
      "01 每日行程",
      "行程ID",
      "日期 開始時間 城市 名稱 日文名稱 狀態"
    ],
    [
      "17 每日餐食",
      "餐食ID",
      "day_id 餐別 覓食區域 狀態"
    ]
  ],
  "2": [
    [
      "02 交通",
      "交通ID",
      "日期 類型 起點 終點 班次 出發時間 抵達時間 狀態"
    ]
  ],
  "3": [
    [
      "03 住宿",
      "住宿ID",
      "入住日期 退房日期 城市 中文名稱 日文名稱 狀態"
    ]
  ],
  "4": [
    [
      "04 景點",
      "景點ID",
      "中文名稱 日文名稱 地區 狀態"
    ]
  ],
  "5": [
    [
      "05 美食",
      "美食ID",
      "名稱 日文名稱 地區 料理類型 狀態"
    ]
  ],
  "7": [
    [
      "10 行前準備",
      "待辦ID",
      "項目 類別 待辦狀態"
    ]
  ]
};
export function project(workbook) {
  return Object.fromEntries(Object.entries(schema).map(([page, tabs]) => [page, tabs.flatMap(([tab, id, list]) => {
    const [headers, ...rows] = workbook[tab] ?? [];
    const fields = list.split(' ');
    if (!headers || [id, '公開範圍', ...fields].some(key => headers.filter(h => h === key).length !== 1)) {
      throw new Error('Unexpected columns: ' + tab);
    }
    const approved = rows.filter(row => row[headers.indexOf('公開範圍')] === '已核准公開');
    const ids = approved.map(row => row[headers.indexOf(id)]);
    if (ids.some(value => !value) || new Set(ids).size !== ids.length) throw new Error('Invalid approved IDs: ' + tab);
    return approved.map(row => fields.map(field => String(row[headers.indexOf(field)] ?? '')).filter(Boolean));
  })]));
}
