const NETWORK_ERROR = 'Không kết nối được máy chủ. Vui lòng thử lại sau.';

// Gọi API và luôn ném lỗi có thông báo tiếng Việt (không để lộ "Failed to fetch").
export async function api(path, {method = 'GET', body} = {}) {
  let response;
  try {
    response = await fetch(path, {
      method,
      headers: body === undefined ? undefined : {'content-type': 'application/json'},
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error(NETWORK_ERROR);
  }
  let data = null;
  try {
    data = await response.json();
  } catch {
    // Không phải JSON: thường là proxy báo lỗi vì máy chủ API đang tắt.
  }
  if (!response.ok) throw new Error(data?.error || NETWORK_ERROR);
  return data;
}
