export async function fetchGet(endpoint) {
  const response = await fetch(endpoint, {
    credentials: "include",
  });
  return await response.json();
}

export async function fetchPost(endpoint, body) {
  const response = await fetch(endpoint, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  return await response.json();
}

export async function fetchDelete(url) {
  const response = await fetch(url, {
    method: "DELETE",
    credentials: "include",
  });
  return await response.json();
}
