/**
 * 默认学时证明展示数据
 */
const DEFAULT_CERTIFICATE_DATA = {
  pageTitle: '继续教育网络学习学时证明',
  bannerTitle: '2024年河南省专技人员继续教育公需课培训班网络学习学时证明',
  certNo: 'GH41240883166',
  name: '张国坤',
  requiredHours: 30,
  electiveHours: 0,
  phone: '15038196630',
  idCard: '411381198806011217',
  organization: '郑州大学第一附属医院郑东院区',
  courses: [
    {
      type: 'required',
      typeLabel: '必修',
      title: '2024年河南省专技人员继续教育公需课培训班',
      completedAt: '2024年11月15日',
      hours: 30,
    },
  ],
};

/**
 * 读取当前页面 URL 查询参数并覆盖默认证明数据，便于无需改代码直接预览不同字段。
 *
 * @param {typeof DEFAULT_CERTIFICATE_DATA} baseData - 基础默认学时证明数据
 * @returns {typeof DEFAULT_CERTIFICATE_DATA} 合并 URL 查询参数后的证明数据副本
 */
function mergeQueryOverrides(baseData) {
  const params = new URLSearchParams(window.location.search);
  const nextData = {
    ...baseData,
    courses: Array.isArray(baseData.courses)
      ? baseData.courses.map((course) => ({ ...course }))
      : [],
  };

  // 支持通过查询参数覆写顶部标题与学员基础信息
  const fieldMappings = [
    ['title', 'bannerTitle'],
    ['certNo', 'certNo'],
    ['name', 'name'],
    ['phone', 'phone'],
    ['idCard', 'idCard'],
    ['org', 'organization'],
  ];

  fieldMappings.forEach(([paramKey, targetKey]) => {
    const value = params.get(paramKey);
    if (value !== null && value !== '') {
      nextData[targetKey] = value;
    }
  });

  // 学时字段仅在传入有效数值时覆盖，避免显示 NaN
  const requiredParam = params.get('required');
  if (requiredParam !== null && requiredParam !== '' && !Number.isNaN(Number(requiredParam))) {
    nextData.requiredHours = Number(requiredParam);
  }

  const electiveParam = params.get('elective');
  if (electiveParam !== null && electiveParam !== '' && !Number.isNaN(Number(electiveParam))) {
    nextData.electiveHours = Number(electiveParam);
  }

  return nextData;
}

/**
 * 构建单条学习内容卡片 DOM 节点（序号由 CSS counter(::before) 自动递增渲染），全程使用安全的 textContent 避免 HTML 注入。
 *
 * @param {{ type?: string, typeLabel?: string, title?: string, completedAt?: string, hours?: number|string }} course - 课程明细对象
 * @returns {HTMLDivElement} 渲染完成的课程卡片元素
 */
function createCourseCard(course) {
  const card = document.createElement('div');
  card.className = 'stylelist';

  const isElective = course.type === 'elective';
  const typeTag = document.createElement('div');
  typeTag.className = 'nr';
  typeTag.dataset.title = isElective ? '1' : '0';
  typeTag.textContent = course.typeLabel || (isElective ? '选修' : '必修');

  const titleEl = document.createElement('div');
  titleEl.textContent = course.title || '';

  const metaEl = document.createElement('div');
  metaEl.className = 'text-f999 f12';

  const completedText = document.createTextNode(`完成时间：${course.completedAt || ''} `);
  const hoursLabel = document.createElement('span');
  hoursLabel.className = 'ml20';
  hoursLabel.textContent = '学时：';
  const hoursText = document.createTextNode(`${course.hours ?? 0} `);

  metaEl.appendChild(completedText);
  metaEl.appendChild(hoursLabel);
  metaEl.appendChild(hoursText);

  card.appendChild(typeTag);
  card.appendChild(titleEl);
  card.appendChild(metaEl);

  return card;
}

/**
 * 将学时证明数据渲染到页面 DOM 中，可供外部脚本动态更新页面内容。
 *
 * @param {Partial<typeof DEFAULT_CERTIFICATE_DATA>} [data] - 需要展示的学时证明数据对象
 * @returns {void}
 */
function renderCertificate(data = DEFAULT_CERTIFICATE_DATA) {
  const merged = {
    ...DEFAULT_CERTIFICATE_DATA,
    ...data,
  };

  if (merged.pageTitle) {
    document.title = merged.pageTitle;
  }

  const textTargets = [
    ['cert-title', merged.bannerTitle],
    ['cert-no-value', merged.certNo],
    ['field-name', merged.name],
    ['field-required-hours', String(merged.requiredHours ?? 0)],
    ['field-elective-hours', String(merged.electiveHours ?? 0)],
    ['field-phone', merged.phone],
    ['field-idcard', merged.idCard],
    ['field-org', merged.organization],
  ];

  textTargets.forEach(([elementId, text]) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.textContent = text ?? '';
    }
  });

  const courseListEl = document.getElementById('course-list');
  if (courseListEl) {
    courseListEl.replaceChildren();
    const courses = Array.isArray(merged.courses) ? merged.courses : [];
    courses.forEach((course) => {
      courseListEl.appendChild(createCourseCard(course));
    });
  }
}

// 挂载到全局对象，方便在控制台或外部脚本中动态替换数据
window.renderCertificate = renderCertificate;

document.addEventListener('DOMContentLoaded', () => {
  const initialData = mergeQueryOverrides(DEFAULT_CERTIFICATE_DATA);
  renderCertificate(initialData);
});
