export async function readJsonResponse(res) {
  const text = await res.text()
  const type = res.headers.get('content-type') || ''
  if ((type.includes('text/html') || text.trimStart().startsWith('<')) && !type.includes('json')) {
    throw new Error(
      'The server returned a web page instead of JSON. Upload the dist/api/ folder, enable PHP on your host, and ensure .htaccess routes /api to api/index.php.'
    )
  }
  try {
    return text ? JSON.parse(text) : {}
  } catch {
    throw new Error('Could not read the server response.')
  }
}