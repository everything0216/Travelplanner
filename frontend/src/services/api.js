const API_BASE_URL = "http://localhost:8080/api";

async function request(url, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // Token expired or invalid
  if (response.status === 401 && token) {
    if (!sessionStorage.getItem("sessionExpired")) {
      sessionStorage.setItem("sessionExpired", "true");

      window.dispatchEvent(
        new Event("auth:session-expired")
      );
    }

    throw new Error("Session expired. Please log in again.");
  }
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  if (options.responseType === "blob") {
    return response.blob();
  }

  return response.json();
}
// =========================
// Trips
// =========================

export async function getTrips() {
  return request(`${API_BASE_URL}/trips`);
}

export async function getTrip(tripId) {
  return request(`${API_BASE_URL}/trips/${tripId}`);
}

export async function createTrip(trip) {
  return request(`${API_BASE_URL}/trips`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(trip),
  });
}

export async function updateTrip(tripId, trip) {
  return request(`${API_BASE_URL}/trips/${tripId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(trip),
  });
}


export async function getMyProfile() {
  return request(`${API_BASE_URL}/users/me`);
}

export async function updateMyProfile(profile) {
  return request(
    `${API_BASE_URL}/users/me`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(profile),
    }
  );
}

// Upload profile avatar
export async function uploadMyAvatar(file) {
  const formData = new FormData();
  formData.append("file", file);

  return request(`${API_BASE_URL}/users/me/avatar`, {
    method: "POST",
    body: formData,
  });
}

// Get profile avatar
export async function getMyAvatar() {
  return request(`${API_BASE_URL}/users/me/avatar`, {
    responseType: "blob",
  });
}

export async function getUserAvatar(userId) {
  return request(`${API_BASE_URL}/users/${userId}/avatar`, {
    responseType: "blob",
  });
}



// =========================
// Members
// =========================

export async function getMembers(tripId) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/members`
  );
}

export async function addMember(tripId, member) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/members`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(member),
    }
  );
}

export async function deleteMember(tripId, memberId) {
  await request(
    `${API_BASE_URL}/trips/${tripId}/members/${memberId}`,
    {
      method: "DELETE",
    }
  );
}


// =========================
// Expenses
// =========================

export async function getExpenses(tripId) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/expenses`
  );
}

export async function createExpense(tripId, expense) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/expenses`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(expense),
    }
  );
}


// =========================
// Settlement
// =========================

export async function getSettlements(tripId) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/settlement`
  );
}


// =========================
// Itinerary
// =========================

export async function getItineraries(tripId) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/itineraries`
  );
}

export async function createItinerary(
  tripId,
  itinerary
) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/itineraries`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(itinerary),
    }
  );
}

export async function updateItinerary(
  tripId,
  itineraryId,
  itinerary
) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/itineraries/${itineraryId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(itinerary),
    }
  );
}

// Generate AI Itinerary
export async function generateAiItinerary(
  tripId,
  preferences
) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/ai-itinerary`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(preferences),
    }
  );
}

export async function deleteItinerary(
  tripId,
  itineraryId
) {
  await request(
    `${API_BASE_URL}/trips/${tripId}/itineraries/${itineraryId}`,
    {
      method: "DELETE",
    }
  );
}

// =========================
// Flights
// =========================


export async function getFlightJourneys(tripId) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/flight-journeys`
  );
}

export async function createFlightJourney(tripId, journey) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/flight-journeys`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(journey),
    }
  );
}

export async function updateFlightJourney(tripId, journeyId, journey) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/flight-journeys/${journeyId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(journey),
    }
  );
}

export async function deleteFlightJourney(tripId, journeyId) {
  await request(
    `${API_BASE_URL}/trips/${tripId}/flight-journeys/${journeyId}`,
    {
      method: "DELETE",
    }
  );
}


 // =========================
 // Memos
 // =========================

export async function getMemos(tripId) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/memos`
  );
}

export async function createMemo(tripId, memo) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/memos`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(memo),
    }
  );
}

export async function updateMemo(tripId, memoId, memo) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/memos/${memoId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(memo),
    }
  );
}

export async function deleteMemo(tripId, memoId) {
  await request(
    `${API_BASE_URL}/trips/${tripId}/memos/${memoId}`,
    {
      method: "DELETE",
    }
  );
}

export async function getMyTravelStats() {
  return request(`${API_BASE_URL}/users/me/stats`);
}

export async function getMyTravelHistory() {
  return request(`${API_BASE_URL}/users/me/history`);
}


// Upload a photo to a trip

// Upload a photo to a trip
export async function uploadTripPhoto(
  tripId,
  file,
  caption = "",
  folderId = null
) {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("caption", caption);

  if (folderId !== null) {
    formData.append("folderId", folderId);
  }

  return request(`${API_BASE_URL}/trips/${tripId}/photos`, {
    method: "POST",
    body: formData,
  });
}


// Get photos of a specific trip
export async function getTripPhotos(tripId) {
  return request(`${API_BASE_URL}/trips/${tripId}/photos`);
}

// Get all photos belonging to accessible trips
export async function getMyPhotos() {
  return request(`${API_BASE_URL}/users/me/photos`);
}

// Delete a photo
export async function deletePhoto(photoId) {
  return request(`${API_BASE_URL}/photos/${photoId}`, {
    method: "DELETE",
  });
}

// Get photo image URL
export function getPhotoImageUrl(photoId) {
  return `${API_BASE_URL}/photos/${photoId}/image`;
}


// Get photo image with JWT authentication
export async function getPhotoImage(photoId) {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_BASE_URL}/photos/${photoId}/image`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to load photo.");
  }

  return response.blob();
}


// Get folders of a specific trip
export async function getPhotoFolders(tripId) {
  return request(`${API_BASE_URL}/trips/${tripId}/photo-folders`);
}

// Create a folder
export async function createPhotoFolder(tripId, name) {
  return request(`${API_BASE_URL}/trips/${tripId}/photo-folders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name }),
  });
}

// Rename a folder
export async function renamePhotoFolder(tripId, folderId, name) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/photo-folders/${folderId}`,
    {
      method: "PUT",
      body: JSON.stringify({ name }),
    }
  );
}

// Delete a folder
export async function deletePhotoFolder(tripId, folderId) {
  return request(
    `${API_BASE_URL}/trips/${tripId}/photo-folders/${folderId}`,
    {
      method: "DELETE",
    }
  );
}

// Move a photo to another folder or uncategorized
export async function movePhotoToFolder(photoId, folderId) {
  return request(`${API_BASE_URL}/photos/${photoId}/folder`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ folderId }),
  });
}


export async function updatePhotoCaption(photoId, caption) {
  return request(`${API_BASE_URL}/photos/${photoId}/caption`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ caption }),
  });
}


