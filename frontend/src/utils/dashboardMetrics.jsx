export function validGPA(value) {
  return Number.isFinite(value) && value >= 0 && value <= 4
}

export const courseName = name => name.trim().replace(/\s+/g, ' ')
const bandIndex = gpa => gpa >= 3.5 ? 4 : Math.floor(gpa)

export function previewRows(rows, filter) {
  if (!filter) return rows.slice(0, 5)
  const result = []
  for (const row of rows) {
    const match = filter.course
      ? courseName(row.course).toLowerCase() === filter.course.toLowerCase()
      : validGPA(row.gpa) && bandIndex(row.gpa) === filter.band
    if (match) result.push(row)
    if (result.length === 5) break
  }
  return result
}

export function dashboardMetrics(rows) {
  const grouped = new Map()
  const bands = ['0–<1', '1–<2', '2–<3', '3–<3.5', '3.5–4'].map(label => ({ label, count: 0 }))
  let sum = 0
  let recorded = 0
  for (const { course, gpa } of rows) {
    const label = courseName(course)
    const key = label.toLowerCase()
    if (!grouped.has(key)) grouped.set(key, { label, count: 0 })
    grouped.get(key).count++
    if (!validGPA(gpa)) continue
    recorded++
    sum += gpa
    bands[bandIndex(gpa)].count++
  }
  const courses = [...grouped.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
  return {
    total: rows.length, missing: rows.length - recorded, recorded,
    average: recorded ? sum / recorded : null, courses, bands,
  }
}
