import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getTrip,
  getMembers,
  addMember,
  deleteMember,
  getExpenses,
  createExpense,
  getSettlements,
  getItineraries,
  createItinerary,
  updateItinerary,
  deleteItinerary,
  getFlightJourneys,
  createFlightJourney,
  updateFlightJourney,
  deleteFlightJourney,
  getMemos,
  createMemo,
  updateMemo,
  deleteMemo,
  uploadTripPhoto,
  getTripPhotos,
  deletePhoto,
  getPhotoImage,
  getPhotoFolders,
  createPhotoFolder,
  renamePhotoFolder,
  deletePhotoFolder,
  movePhotoToFolder,
  updatePhotoCaption,
  getUserAvatar,
  updateTrip,
  generateAiItinerary,
} from "../services/api";
import "../styles/TripDetail.css";

function TripDetail() {
  const { tripId } = useParams();

  const [trip, setTrip] = useState(null);
  const [profile, setProfile] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileNickname, setProfileNickname] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [members, setMembers] = useState([]);
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState("");

  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState("");
  const [paidByMemberId, setPaidByMemberId] = useState("");
  const [participantIds, setParticipantIds] = useState([]);

  const [settlements, setSettlements] = useState([]);

  const [itineraries, setItineraries] = useState([]);

  const [itineraryDate, setItineraryDate] = useState("");
  const [itineraryTime, setItineraryTime] = useState("");
  const [itineraryLocation, setItineraryLocation] = useState("");
  const [itineraryMapsUrl, setItineraryMapsUrl] = useState("");
  const [itineraryNote, setItineraryNote] = useState("");
  const [itineraryCost, setItineraryCost] = useState("");
  const [activeSection, setActiveSection] = useState("overview");
  const [showItineraryForm, setShowItineraryForm] = useState(false);
  const [editingItineraryId, setEditingItineraryId] = useState(null);
  const [selectedDay, setSelectedDay] = useState(0);

  // Photos
  const [photos, setPhotos] = useState([]);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoCaption, setPhotoCaption] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoUrls, setPhotoUrls] = useState({});
  const [editingPhotoId, setEditingPhotoId] = useState(null);
  const [editingCaption, setEditingCaption] = useState("");
  const [savingCaption, setSavingCaption] = useState(false);

  // Photo Folders
  const [photoFolders, setPhotoFolders] = useState([]);
  const [selectedFolderId, setSelectedFolderId] = useState(null);
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [editingFolderId, setEditingFolderId] = useState(null);
  const [toast, setToast] = useState("");


  // AI Travel Assistant
  const [showAiForm, setShowAiForm] = useState(false);

  const [aiBudget, setAiBudget] = useState("");
  const [aiPreferences, setAiPreferences] = useState([]);
  const [aiExtraRequirements, setAiExtraRequirements] = useState("");

  const [aiItinerary, setAiItinerary] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState("");


  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  const emptyFlight = {
    segment: "Outbound",
    airline: "",
    flightNumber: "",
    departureAirport: "",
    arrivalAirport: "",
    departureTime: "",
    arrivalTime: "",
    bookingReference: "",
    bookingUrl: "",
    note: "",
  };

  const emptyJourney = {
  journeyType: "Outbound",
  journeyName: "",
  flights: [
    {
      airline: "",
      flightNumber: "",
      departureAirport: "",
      arrivalAirport: "",
      departureTime: "",
      arrivalTime: "",
      bookingReference: "",
      bookingUrl: "",
      note: "",
    },
  ],
};

  const [flightJourneys, setFlightJourneys] = useState([]);
  const [showJourneyForm, setShowJourneyForm] = useState(false);
  const [journeyForm, setJourneyForm] = useState(emptyJourney);
  const [editingJourneyId, setEditingJourneyId] = useState(null);
  const [journeySaveMessage, setJourneySaveMessage] = useState("");
  
  const [memos, setMemos] = useState([]);
  const [showMemoForm, setShowMemoForm] = useState(false);
  const [editingMemoId, setEditingMemoId] = useState(null);

  const emptyMemo = {
    title: "",
    content: "",
    completed: false,
  };

  const [memoForm, setMemoForm] = useState({ ...emptyMemo });
    

  const [loading, setLoading] = useState(true);

  const filteredPhotos = photos.filter((photo) =>
  selectedFolderId === null
    ? photo.folderId == null
    : photo.folderId === selectedFolderId
  );

  const currentFolderName =
  selectedFolderId === null
    ? "Uncategorized"
    : photoFolders.find(
        (folder) => folder.id === selectedFolderId
      )?.name || "Photo Gallery";


  const getFolderPhotoCount = (folderId) => {
    return photos.filter((photo) =>
      folderId === null
        ? photo.folderId == null
        : photo.folderId === folderId
    ).length;
  };


  // Dashboard statistics

  // Trip duration
  const tripDuration =
    trip?.startDate && trip?.endDate
      ? Math.max(
          1,
          Math.ceil(
            (new Date(trip.endDate) - new Date(trip.startDate)) /
              (1000 * 60 * 60 * 24)
          ) + 1
        )
      : 0;

  // Total budget
  const totalBudget = Number(trip?.budget ?? 0);

  // Total expenses
  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount ?? 0),
    0
  );

  // Remaining budget
  const remainingBudget = totalBudget - totalExpenses;

  // Budget usage percentage
  const budgetUsage =
    totalBudget > 0
      ? Math.round((totalExpenses / totalBudget) * 100)
      : 0;

  // Memo statistics
  const completedMemoCount = memos.filter(
    (memo) => memo.completed
  ).length;

  const pendingMemoCount = memos.length - completedMemoCount;

  useEffect(() => {
      loadTrip();
      loadMembers();
      loadExpenses();
      loadSettlements();
      loadItineraries();
      loadFlightJourneys();
      loadMemos();
      loadPhotos();
  }, [tripId]);

  useEffect(() => {
  let isMounted = true;
  const objectUrls = [];

  async function loadPhotoImages() {
    try {
      const urlEntries = await Promise.all(
        photos.map(async (photo) => {
          const blob = await getPhotoImage(photo.id);
          const url = URL.createObjectURL(blob);

          objectUrls.push(url);

          return [photo.id, url];
        })
      );

      if (isMounted) {
        setPhotoUrls(Object.fromEntries(urlEntries));
      }
    } catch (error) {
      console.error("Error loading photo images:", error);
    }
  }

  if (photos.length > 0) {
    loadPhotoImages();
  } else {
    setPhotoUrls({});
  }

  return () => {
    isMounted = false;
    objectUrls.forEach((url) => URL.revokeObjectURL(url));
  };
}, [photos]);

// Load photo folders
useEffect(() => {
  async function loadPhotoFolders() {
    try {
      const data = await getPhotoFolders(tripId);
      setPhotoFolders(data);
    } catch (error) {
      console.error("Error loading photo folders:", error);
    }
  }

  if (tripId) {
    loadPhotoFolders();
  }
}, [tripId]);

  async function loadTrip() {
    try {
      const data = await getTrip(tripId);
      setTrip(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

async function handleSaveBudget() {
  const newBudget = Number(budgetInput);

  if (!Number.isFinite(newBudget) || newBudget < 0) {
    alert("Please enter a valid budget.");
    return;
  }

  try {
    await updateTrip(tripId, {
      ...trip,
      budget: newBudget,
    });

    await loadTrip();
    setIsEditingBudget(false);
  } catch (error) {
    console.error("Error updating budget:", error);
    alert("Failed to update budget.");
  }
}

  async function loadMembers() {
  try {
    const data = await getMembers(tripId);

    const membersWithAvatars = await Promise.all(
      data.map(async (member) => {
        if (!member.userId || !member.avatarUrl) {
          return {
            ...member,
            avatarSrc: "",
          };
        }

        try {
          const blob = await getUserAvatar(member.userId);

          return {
            ...member,
            avatarSrc: URL.createObjectURL(blob),
          };
        } catch (error) {
          console.log(`No avatar found for ${member.name}`);

          return {
            ...member,
            avatarSrc: "",
          };
        }
      })
    );

    setMembers(membersWithAvatars);
  } catch (error) {
    console.error("Failed to load members:", error);
  }
}

  async function loadMemos() {
  try {
    const data = await getMemos(tripId);
    setMemos(data);
  } catch (error) {
    console.error("Error loading memos:", error);
  }
}




function handleMemoInputChange(event) {
  const { name, value } = event.target;

  setMemoForm((prev) => ({
    ...prev,
    [name]: value,
  }));
}

function resetMemoForm() {
  setMemoForm({ ...emptyMemo });
  setEditingMemoId(null);
  setShowMemoForm(false);
}

function handleEditMemo(memo) {
  setEditingMemoId(memo.id);
  setMemoForm({
    title: memo.title || "",
    content: memo.content || "",
    completed: memo.completed ?? false,
  });
  setShowMemoForm(true);
}

async function handleSaveMemo(event) {
  event.preventDefault();

  try {
    if (editingMemoId) {
      await updateMemo(tripId, editingMemoId, memoForm);
    } else {
      await createMemo(tripId, memoForm);
    }

    await loadMemos();
    resetMemoForm();
  } catch (error) {
    console.error("Error saving memo:", error);
    alert(`儲存 Memo 失敗：${error.message}`);
  }
}

async function handleDeleteMemo(memoId) {
  if (!window.confirm("確定要刪除這則備忘錄嗎？")) {
    return;
  }

  try {
    await deleteMemo(tripId, memoId);
    await loadMemos();
  } catch (error) {
    console.error("Error deleting memo:", error);
    alert(`刪除 Memo 失敗：${error.message}`);
  }
}

  async function handleToggleMemo(memo) {
    try {
      await updateMemo(tripId, memo.id, {
        title: memo.title,
        content: memo.content,
        completed: !memo.completed,
      });

      await loadMemos();
    } catch (error) {
      console.error("Error updating memo:", error);
      alert(`更新 Memo 失敗：${error.message}`);
    }
  }

  async function loadPhotos() {
  try {
    const data = await getTripPhotos(tripId);
    setPhotos(data);
  } catch (error) {
    console.error("Error loading photos:", error);
  }
}

  
async function handlePhotoUpload(event) {
  event.preventDefault();

  if (!selectedFile) {
    setToast("Please select a photo first.");
    return;
  }

  try {
    setUploadingPhoto(true);

    await uploadTripPhoto(
      tripId,
      selectedFile,
      photoCaption,
      selectedFolderId
    );

    await loadPhotos();

    setSelectedFile(null);
    setPhotoCaption("");

    // Reset file input
    event.target.reset();

    setToast("Photo uploaded successfully!");
  } catch (error) {
    console.error("Error uploading photo:", error);
    setToast(`Photo upload failed: ${error.message}`);
  } finally {
    setUploadingPhoto(false);
  }
}


async function handleCreateFolder() {
  const name = folderName.trim();

  if (!name) {
    setToast("Please enter a folder name.");
    return;
  }

  try {
    await createPhotoFolder(tripId, name);

    const data = await getPhotoFolders(tripId);
    setPhotoFolders(data);

    setFolderName("");
    setShowFolderForm(false);

    setToast("Folder created successfully!");
  } catch (error) {
    console.error("Error creating folder:", error);
    setToast(`Failed to create folder: ${error.message}`);
  }
}



async function handleRenameFolder(folderId) {
  const folder = photoFolders.find(
    (item) => item.id === folderId
  );

  if (!folder) return;

  const newName = window.prompt(
    "Enter the new folder name:",
    folder.name
  );

  if (newName === null) return;

  if (!newName.trim()) {
    setToast("Folder name cannot be empty.");
    return;
  }

  try {
    await renamePhotoFolder(
      tripId,
      folderId,
      newName.trim()
    );

    const data = await getPhotoFolders(tripId);
    setPhotoFolders(data);

    setToast("Folder renamed successfully!");
  } catch (error) {
    console.error("Error renaming folder:", error);
    setToast(`Failed to rename folder: ${error.message}`);
  }
}


async function handleDeletePhoto(photoId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this photo?"
  );

  if (!confirmed) {
    return;
  }

  try {
    await deletePhoto(photoId);
    await loadPhotos();

    alert("Photo deleted successfully!");
  } catch (error) {
    console.error("Error deleting photo:", error);
    alert(`Failed to delete photo: ${error.message}`);
  }
}


async function handleDeleteFolder(folderId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this folder? Photos inside will be moved to Uncategorized."
  );

  if (!confirmed) return;

  try {
    await deletePhotoFolder(tripId, folderId);

    const data = await getPhotoFolders(tripId);
    setPhotoFolders(data);

    if (selectedFolderId === folderId) {
      setSelectedFolderId(null);
    }

    await loadPhotos();

    setToast("Folder deleted successfully!");
  } catch (error) {
    console.error("Error deleting folder:", error);
    setToast(`Failed to delete folder: ${error.message}`);
  }
}



async function handleMovePhoto(photoId, folderId) {
  try {
    await movePhotoToFolder(photoId, folderId);
    await loadPhotos();

    setToast("Photo moved successfully!");
  } catch (error) {
    console.error("Error moving photo:", error);
    setToast(`Failed to move photo: ${error.message}`);
  }
}


function handleEditCaption(photo) {
  setEditingPhotoId(photo.id);
  setEditingCaption(photo.caption || "");
}


async function handleSaveCaption(photoId) {
  const caption = editingCaption.trim();

  // 檢查是否為空白
  if (!caption) {
    setToast("Photo name cannot be empty!");
    return;
  }

  // 避免重複儲存
  if (savingCaption) return;

  try {
    setSavingCaption(true);

    const updatedPhoto = await updatePhotoCaption(
      photoId,
      caption
    );

    setPhotos((prev) =>
      prev.map((photo) =>
        photo.id === photoId ? updatedPhoto : photo
      )
    );

    setSelectedPhoto((prev) =>
      prev?.id === photoId ? updatedPhoto : prev
    );

    setEditingPhotoId(null);
    setEditingCaption("");
    setToast("Photo name updated successfully!");
  } catch (error) {
    console.error("Error updating photo caption:", error);
    setToast(`Failed to update photo name: ${error.message}`);
  } finally {
    setSavingCaption(false);
  }
}


  async function loadFlightJourneys() {
  try {
    const data = await getFlightJourneys(tripId);
    setFlightJourneys(data);
  } catch (error) {
    console.error("Error loading flight journeys:", error);
  }
}

function addFlightSegment() {
  setJourneyForm((prev) => ({
    ...prev,
    flights: [
      ...prev.flights,
      {
        airline: "",
        flightNumber: "",
        departureAirport: "",
        arrivalAirport: "",
        departureTime: "",
        arrivalTime: "",
        bookingReference: "",
        bookingUrl: "",
        note: "",
      },
    ],
  }));
}

function removeFlightSegment(index) {
  setJourneyForm((prev) => ({
    ...prev,
    flights: prev.flights.filter((_, i) => i !== index),
  }));
}

function handleJourneyFlightChange(index, event) {
  const { name, value } = event.target;

  setJourneyForm((prev) => ({
    ...prev,
    flights: prev.flights.map((flight, i) =>
      i === index
        ? { ...flight, [name]: value }
        : flight
    ),
  }));
}

function handleJourneyChange(event) {
  const { name, value } = event.target;

  setJourneyForm((prev) => ({
    ...prev,
    [name]: value,
  }));
}

  async function loadExpenses() {
    try {
      const data = await getExpenses(tripId);
      setExpenses(data);
    } catch (error) {
      console.error(error);
    }
  }

  // Generate AI Itinerary
async function handleGenerateAiItinerary() {
  if (!aiPreferences.length && !aiExtraRequirements.trim()) {
    setAiError("Please select at least one travel preference or enter additional requirements.");
    return;
  }

  if (aiBudget && Number(aiBudget) < 0) {
    setAiError("Budget cannot be negative.");
    return;
  }

  setIsGenerating(true);
  setAiError("");
  setAiItinerary([]);

  try {
    const preferences = {
      budget: aiBudget ? Number(aiBudget) : null,
      preferences: aiPreferences,
      extraRequirements: aiExtraRequirements,
    };

    const result = await generateAiItinerary(
      tripId,
      preferences
    );

    if (!Array.isArray(result) || result.length === 0) {
      throw new Error("No itinerary was generated.");
    }

    setAiItinerary(result);

    // Hide the input form after generation
    setShowAiForm(false);

  } catch (error) {
    console.error("AI itinerary generation failed:", error);

    setAiError(
      error.message || "Failed to generate itinerary. Please try again."
    );

  } finally {
    setIsGenerating(false);
  }
}


// Save AI Generated Itinerary
async function handleSaveAiItinerary() {
  if (aiItinerary.length === 0) {
    setAiError("There are no activities to save.");
    return;
  }

  // Validate itinerary dates
  const invalidDate = aiItinerary.some(
    (item) =>
      !item.date ||
      item.date < trip.startDate ||
      item.date > trip.endDate
  );

  if (invalidDate) {
    setAiError("Please make sure all activities are within your trip dates.");
    return;
  }

  // Validate required fields
  const invalidActivity = aiItinerary.some(
    (item) => !item.time || !item.location?.trim()
  );

  if (invalidActivity) {
    setAiError("Please fill in the time and location for every activity.");
    return;
  }

  const confirmed = window.confirm(
    `Save ${aiItinerary.length} activities to your itinerary?`
  );

  if (!confirmed) return;

  setIsGenerating(true);
  setAiError("");

  let savedCount = 0;

  try {
    for (const item of aiItinerary) {
      await createItinerary(tripId, {
        date: item.date,
        time: item.time,
        location: item.location.trim(),
        googleMapsUrl: item.googleMapsUrl || "",
        note: item.note || "",
        cost: Number(item.cost || 0),
      });

      savedCount++;
    }

    await loadItineraries();

    setAiItinerary([]);
    setShowAiForm(false);

    alert("AI itinerary saved successfully!");

  } catch (error) {
    console.error("Failed to save AI itinerary:", error);

    setAiError(
      savedCount > 0
        ? `${savedCount} activities were saved, but saving failed. Please check your itinerary before trying again.`
        : "Failed to save AI itinerary. Please try again."
    );
  } finally {
    setIsGenerating(false);
  }
}


  async function loadItineraries() {
    try {
      const data = await getItineraries(tripId);
      setItineraries(data);
    } catch (error) {
      console.error(error);
    }
  }

  

  async function handleAddMember(event) {
    event.preventDefault();

    try {
      const newMember = await addMember(tripId, {
        name: memberName,
        email: memberEmail,
      });

      setMembers((prev) => [...prev, newMember]);

      setMemberName("");
      setMemberEmail("");
    } catch (error) {
      console.error(error);
      alert("Failed to add member.");
    }
  }

  const [showDeleteMemberModal, setShowDeleteMemberModal] = useState(false);
const [selectedMember, setSelectedMember] = useState(null);

const handleDeleteMember = (member) => {
  setSelectedMember(member);
  setShowDeleteMemberModal(true);
};

const confirmDeleteMember = async () => {
  if (!selectedMember) return;

  try {
    await deleteMember(tripId, selectedMember.id);

    setMembers((prevMembers) =>
      prevMembers.filter(
        (member) => member.id !== selectedMember.id
      )
    );

    setShowDeleteMemberModal(false);
    setSelectedMember(null);
  } catch (error) {
    console.error("Failed to delete member:", error);
    alert("Failed to remove member.");
  }
};

  async function handleCreateItinerary(event) {
    event.preventDefault();

    try {
      const itinerary = {
        date: itineraryDate,
        time: itineraryTime,
        location: itineraryLocation,
        googleMapsUrl: itineraryMapsUrl,
        note: itineraryNote,
        cost: itineraryCost
          ? Number(itineraryCost)
          : 0,
      };

      const newItinerary =
        await createItinerary(
          tripId,
          itinerary
        );

      setItineraries((prev) => [
        ...prev,
        newItinerary,
      ]);

      setItineraryDate("");
      setItineraryTime("");
      setItineraryLocation("");
      setItineraryMapsUrl("");
      setItineraryNote("");
      setItineraryCost("");

      setShowItineraryForm(false);

    } catch (error) {
      console.error(error);
      alert("Failed to create itinerary.");
    }
  }


  async function handleSaveJourney(event) {
  event.preventDefault();

  const journeyData = {
    ...journeyForm,
    flights: journeyForm.flights.map((flight) => ({
      ...flight,
      departureTime: flight.departureTime || null,
      arrivalTime: flight.arrivalTime || null,
    })),
  };

  try {
    if (editingJourneyId) {
      await updateFlightJourney(
        tripId,
        editingJourneyId,
        journeyData
      );
    } else {
      await createFlightJourney(tripId, journeyData);
    }

    await loadFlightJourneys();

    setJourneyForm({
      ...emptyJourney,
      flights: [{ ...emptyJourney.flights[0] }],
    });

    setEditingJourneyId(null);
    setShowJourneyForm(false);
    setJourneySaveMessage("Journey saved successfully ✓");

    setTimeout(() => {
      setJourneySaveMessage("");
    }, 3000);
  } catch (error) {
    console.error("Error saving flight journey:", error);
    alert(`儲存航程失敗：${error.message}`);
  }
}

async function handleDeleteJourney(journeyId) {
  const confirmed = window.confirm("確定要刪除這趟航程及所有航段嗎？");

  if (!confirmed) return;

  try {
    await deleteFlightJourney(tripId, journeyId);
    await loadFlightJourneys();
  } catch (error) {
    console.error("Error deleting flight journey:", error);
    alert(`刪除航程失敗：${error.message}`);
  }
}

function handleEditJourney(journey) {
  setJourneyForm({
    journeyType: journey.journeyType || "Outbound",
    journeyName: journey.journeyName || "",
    flights: journey.flights.map((flight) => ({
      airline: flight.airline || "",
      flightNumber: flight.flightNumber || "",
      departureAirport: flight.departureAirport || "",
      arrivalAirport: flight.arrivalAirport || "",
      departureTime: flight.departureTime || "",
      arrivalTime: flight.arrivalTime || "",
      bookingReference: flight.bookingReference || "",
      bookingUrl: flight.bookingUrl || "",
      note: flight.note || "",
    })),
  });

  setEditingJourneyId(journey.id);

  setTimeout(() => {
    document.getElementById("journey-form")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, 100);
}


    const handleUpdateItinerary = async (event) => {
    event.preventDefault();

    try {
      const updatedItinerary =
        await updateItinerary(
          tripId,
          editingItineraryId,
          {
            date: itineraryDate,
            time: itineraryTime,
            location: itineraryLocation,
            googleMapsUrl: itineraryMapsUrl,
            note: itineraryNote,
            cost: itineraryCost
              ? Number(itineraryCost)
              : 0,
          }
        );

      setItineraries((prev) =>
        prev.map((item) =>
          item.id === editingItineraryId
            ? updatedItinerary
            : item
        )
      );

      setEditingItineraryId(null);
      setShowItineraryForm(false);

      setItineraryDate("");
      setItineraryTime("");
      setItineraryLocation("");
      setItineraryMapsUrl("");
      setItineraryNote("");
      setItineraryCost("");

    } catch (error) {
      console.error(
        "Failed to update itinerary:",
        error
      );

      alert("Failed to update activity.");
    }
  };

const handleEditItinerary = (itinerary) => {
  setEditingItineraryId(itinerary.id);

  setItineraryDate(itinerary.date || "");
  setItineraryTime(itinerary.time?.slice(0, 5) || "");
  setItineraryLocation(itinerary.location || "");
  setItineraryMapsUrl(itinerary.googleMapsUrl || "");
  setItineraryNote(itinerary.note || "");
  setItineraryCost(itinerary.cost ?? "");

  setShowItineraryForm(true);
};

const handleDeleteItinerary = async (itineraryId) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this activity?"
  );

  if (!confirmed) {
    return;
  }

  try {
    await deleteItinerary(
      tripId,
      itineraryId
    );

    setItineraries((prev) =>
      prev.filter(
        (item) => item.id !== itineraryId
      )
    );

  } catch (error) {
    console.error(
      "Failed to delete itinerary:",
      error
    );

    alert("Failed to delete activity.");
  }
};
const handleCreateExpense = async (event) => {
  event.preventDefault();

  try {
    await createExpense(tripId, {
      description,
      amount: Number(amount),
      date: expenseDate,
      paidByMemberId: Number(paidByMemberId),
      participantIds,
    });

    // 重新載入費用列表
    await loadExpenses();

    // 清空表單
    setDescription("");
    setAmount("");
    setExpenseDate("");
    setPaidByMemberId("");
    setParticipantIds([]);

  } catch (error) {
    console.error("Failed to create expense:", error);
    alert("Failed to create expense. Please try again.");
  }
};

  async function loadSettlements() {
  try {
    const data = await getSettlements(tripId);
    setSettlements(data);
  } catch (error) {
    console.error(error);
  }
}

  function handleParticipantChange(memberId) {
    if (participantIds.includes(memberId)) {
      setParticipantIds(
        participantIds.filter((id) => id !== memberId)
      );
    } else {
      setParticipantIds([
        ...participantIds,
        memberId,
      ]);
    }
  }

  function getMemberName(memberId) {
    const member = members.find(
      (member) => member.id === memberId
    );

    return member ? member.name : "Unknown";
  }

  if (loading) {
    return <p className="loading">Loading...</p>;
  }

  if (!trip) {
    return <p className="loading">Trip not found.</p>;
  }

  const getTripDates = () => {
  if (!trip?.startDate || !trip?.endDate) {
    return [];
  }

  const dates = [];

  const currentDate = new Date(`${trip.startDate}T00:00:00`);
  const endDate = new Date(`${trip.endDate}T00:00:00`);

  while (currentDate <= endDate) {
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, "0");
    const day = String(currentDate.getDate()).padStart(2, "0");

    const date = `${year}-${month}-${day}`;

    dates.push(date);

    currentDate.setDate(currentDate.getDate() + 1);
  }

  return dates;
};

const tripDates = getTripDates();

const selectedDate = tripDates[selectedDay];



const selectedItineraries = itineraries
  .filter((itinerary) => itinerary.date === selectedDate)
  .sort((a, b) =>
    (a.time || "").localeCompare(b.time || "")
  );

  return (
    <div className="trip-detail">

      {/* Back */}
      <Link to="/" className="back-link">
        ← Back to Trips
      </Link>

            {/* Trip Header */}
      <div className="trip-header">
        <div>
          <h1>{trip.name}</h1>

          <div className="trip-info">
            <span>📍 {trip.destination}</span>

            <span>
              📅 {trip.startDate} ~ {trip.endDate}
            </span>

            <span className="budget-info">
              💰 Budget: ${trip.budget}
            </span>
          </div>
        </div>
      </div>

      {/* Feature Tabs */}
      <div className="trip-tabs">


        <button
          className={activeSection === "overview" ? "active" : ""}
          onClick={() => setActiveSection("overview")}
        >
          Overview
        </button>

        <button
          className={activeSection === "members" ? "active" : ""}
          onClick={() => setActiveSection("members")}
        >
          Members
        </button>

        <button
          className={activeSection === "memos" ? "active" : ""}
          onClick={() => setActiveSection("memos")}
        >
          Memo
        </button>

        <button
          type="button"
          className={activeSection === "flights" ? "active" : ""}
          onClick={() => setActiveSection("flights")}
        >
          Flights
        </button>

        <button
          className={activeSection === "itinerary" ? "active" : ""}
          onClick={() => setActiveSection("itinerary")}
        >
          Itinerary
        </button>

        
        <button
          className={activeSection === "expenses" ? "active" : ""}
          onClick={() => setActiveSection("expenses")}
        >
          Expenses
        </button>

        <button
          className={activeSection === "settlement" ? "active" : ""}
          onClick={() => setActiveSection("settlement")}
        >
          Settlement
        </button>

        <button
          className={activeSection === "photos" ? "active" : ""}
          onClick={() => setActiveSection("photos")}
        >
          Photos
        </button>

      </div>

      {/* Overview */}
{activeSection === "overview" && (
  <section className="section overview-section">
    <div className="section-header">
      <div>
        <h2>Trip Overview</h2>
        <p className="section-description">
          Your trip at a glance
        </p>
      </div>
    </div>

    {/* Trip Statistics */}
    <div className="overview-grid">
      <div className="overview-card">
        <div className="overview-card-icon">📅</div>
        <div className="overview-card-label">Trip Duration</div>
        <div className="overview-card-value">
          {tripDuration} {tripDuration === 1 ? "day" : "days"}
        </div>
        <div className="overview-card-description">
          {trip.startDate} – {trip.endDate}
        </div>
      </div>

      <div className="overview-card">
        <div className="overview-card-icon">👥</div>
        <div className="overview-card-label">Travel Members</div>
        <div className="overview-card-value">
          {members.length}
        </div>
        <div className="overview-card-description">
          {members.length === 1 ? "member" : "members"} joining
        </div>
      </div>

      <div className="overview-card">
        <div className="overview-card-icon">🗓️</div>
        <div className="overview-card-label">Itinerary</div>
        <div className="overview-card-value">
          {itineraries.length}
        </div>
        <div className="overview-card-description">
          Planned activities
        </div>
      </div>

      <div className="overview-card">
        <div className="overview-card-icon">✈️</div>
        <div className="overview-card-label">Flights</div>
        <div className="overview-card-value">
          {flightJourneys.reduce(
            (total, journey) => total + journey.flights.length,
            0
          )}
        </div>
        <div className="overview-card-description">
          Saved flight segments
        </div>
      </div>
    </div>

    {/* Budget Overview */}
    <div className="overview-budget-card">
      <div className="overview-budget-header">
        <div>
          <h3>💰 Budget Overview</h3>
          <p className="section-description">
            Track your travel expenses
          </p>
        </div>

        <div className="budget-header-actions">
          <button
            type="button"
            className="overview-link-button"
            onClick={() => setActiveSection("expenses")}
          >
            View Expenses <span>→</span>
          </button>

          <button
            type="button"
            className="overview-link-button"
            onClick={() => {
              setBudgetInput(String(totalBudget));
              setIsEditingBudget(true);
            }}
          >
            Edit Budget
          </button>
        </div>
      </div>

      {isEditingBudget && (
          <div className="budget-edit-form">
            <label>New Total Budget</label>

            <input
              type="number"
              min="0"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              placeholder="Enter budget"
            />

            <div className="budget-edit-actions">
              <button
                type="button"
                onClick={handleSaveBudget}
              >
                Save
              </button>

              <button
                type="button"
                onClick={() => setIsEditingBudget(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

      <div className="overview-budget-grid">
        <div>
          <div className="overview-card-label">Total Budget</div>
          <div className="overview-money">
            ${totalBudget.toLocaleString()}
          </div>
        </div>

        <div>
          <div className="overview-card-label">Total Expenses</div>
          <div className="overview-money">
            ${totalExpenses.toLocaleString()}
          </div>
        </div>

        <div>
          <div className="overview-card-label">Remaining Budget</div>
          <div
            className={`overview-money ${
              remainingBudget < 0 ? "over-budget" : ""
            }`}
          >
            ${remainingBudget.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="overview-progress-info">
        <span>Budget used</span>
        <span>{budgetUsage}%</span>
      </div>

      <div
        className="overview-progress-track"
        role="progressbar"
        aria-label="Budget used"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(budgetUsage, 100)}
      >
        <div
          className={`overview-progress-fill ${
            budgetUsage > 100 ? "over-budget" : ""
          }`}
          style={{
            width: `${Math.min(budgetUsage, 100)}%`,
          }}
        />
      </div>

      {totalBudget === 0 ? (
        <p className="overview-budget-note">
          No budget set for this trip yet.
        </p>
      ) : budgetUsage > 100 ? (
        <p className="overview-budget-note over-budget">
          You have exceeded your budget by $
          {Math.abs(remainingBudget).toLocaleString()}.
        </p>
      ) : (
        <p className="overview-budget-note">
          {budgetUsage}% of your budget has been used.
        </p>
      )}
    </div>

    {/* Memo Overview */}
    <div className="overview-memo-card">
      <div className="overview-memo-header">
        <div>
          <h3>📝 Travel Memos</h3>
          <p className="section-description">
            Keep track of your travel notes
          </p>
        </div>

        <button
          type="button"
          className="overview-link-button"
          onClick={() => setActiveSection("memos")}
        >
          View Memos <span>→</span>
        </button>
      </div>

      <div className="overview-memo-stats">
        <div>
          <span className="overview-memo-number">
            {pendingMemoCount}
          </span>
          <span>Pending</span>
        </div>

        <div>
          <span className="overview-memo-number">
            {completedMemoCount}
          </span>
          <span>Completed</span>
        </div>
      </div>
    </div>
  </section>
)}

      
{/* Members */}
{activeSection === "members" && (
  <section className="section members-section">

    <div className="section-header">
      <div>
        <span className="members-eyebrow">TRAVEL TEAM</span>
        <h2>Members</h2>
        <p className="section-description">
          Manage the people joining this trip.
        </p>
      </div>

      <span className="members-count">
        {members.length} {members.length === 1 ? "Member" : "Members"}
      </span>
    </div>

    {/* Member List */}
    {members.length === 0 ? (
      <div className="members-empty">
        <div className="members-empty-icon">👥</div>
        <h3>No members yet</h3>
        <p>Invite your friends and plan this adventure together.</p>
      </div>
    ) : (
      <div className="member-list">
        {members.map((member) => (
          <div className="member-card" key={member.id}>

            <div className="member-avatar">
              {member.avatarSrc ? (
                <img
                  src={member.avatarSrc}
                  alt={`${member.name}'s avatar`}
                  className="member-avatar-image"
                />
              ) : (
                member.name.charAt(0).toUpperCase()
              )}
            </div>

            <div className="member-info">
              <div className="member-name">
                {member.name}
              </div>

              <div className="member-email">
                {member.email}
              </div>
            </div>

            <button
              type="button"
              className="remove-member-button"
              onClick={() => handleDeleteMember(member)}
              title={`Remove ${member.name}`}
              aria-label={`Remove ${member.name}`}
            >
              ×
            </button>

          </div>
        ))}  
      </div>
    )}
    {showDeleteMemberModal && (
  <div
    className="member-delete-overlay"
    onClick={() => {
      setShowDeleteMemberModal(false);
      setSelectedMember(null);
    }}
  >
    <div
      className="member-delete-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="member-delete-icon">
        !
      </div>

      <h3>Remove Member?</h3>

      <p>
        Are you sure you want to remove{" "}
        <strong>{selectedMember?.name}</strong> from this trip?
      </p>

      <div className="member-delete-actions">
        <button
          type="button"
          className="member-delete-cancel"
          onClick={() => {
            setShowDeleteMemberModal(false);
            setSelectedMember(null);
          }}
        >
          Cancel
        </button>

        <button
          type="button"
          className="member-delete-confirm"
          onClick={confirmDeleteMember}
        >
          Remove Member
        </button>
      </div>
    </div>
  </div>
)}

    {/* Add Member */}
    <form
      className="form add-member-form"
      onSubmit={handleAddMember}
    >
      <div className="add-member-heading">
        <div className="add-member-icon">＋</div>
        <div>
          <h3>Add a Member</h3>
          <p>Invite someone to join your trip.</p>
        </div>
      </div>

      <div className="form-row">

        <div className="form-group">
          <label>Name</label>
          <input
            type="text"
            placeholder="e.g. Alice"
            value={memberName}
            onChange={(event) =>
              setMemberName(event.target.value)
            }
            required
          />
        </div>

        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            placeholder="e.g. alice@gmail.com"
            value={memberEmail}
            onChange={(event) =>
              setMemberEmail(event.target.value)
            }
            required
          />
        </div>

      </div>

      <button
        type="submit"
        className="primary-button add-member-submit"
      >
        ＋ Add Member
      </button>
    </form>

  </section>
)}


      
{activeSection === "memos" && (
  <div className="memo-section">
    <div className="memo-header">
      <div>
        <h2>Travel Memo</h2>
        <p>Keep your travel plans and important notes in one place.</p>
      </div>

      <button
        type="button"
        className="memo-add-btn"
        onClick={() => {
          setMemoForm({ ...emptyMemo });
          setEditingMemoId(null);
          setShowMemoForm((prev) => !prev);
        }}
      >
        {showMemoForm ? "Close" : "+ Add Memo"}
      </button>
    </div>

    {showMemoForm && (
      <form className="memo-form" onSubmit={handleSaveMemo}>
        <label htmlFor="memo-title">Title</label>
        <input
          id="memo-title"
          name="title"
          value={memoForm.title}
          onChange={handleMemoInputChange}
          placeholder="e.g. Things to bring"
          required
        />

        <label htmlFor="memo-content">Content</label>
        <textarea
          id="memo-content"
          name="content"
          value={memoForm.content}
          onChange={handleMemoInputChange}
          placeholder="Write down your travel notes..."
          rows={5}
        />

        <div className="memo-form-actions">
          <button type="submit" className="memo-save-btn">
            {editingMemoId ? "Save Changes" : "Create Memo"}
          </button>

          <button
            type="button"
            className="memo-cancel-btn"
            onClick={resetMemoForm}
          >
            Cancel
          </button>
        </div>
      </form>
    )}

    <div className="memo-list">
      {memos.length === 0 ? (
        <div className="memo-empty">
          <h3>No memos yet</h3>
          <p>Add a memo to keep important travel information handy.</p>
        </div>
      ) : (
        memos.map((memo) => (
          <article
            key={memo.id}
            className={`memo-card ${memo.completed ? "completed" : ""}`}
          >
            <div className="memo-card-content">
              <label className="memo-completed">
                <input
                  type="checkbox"
                  checked={memo.completed}
                  onChange={() => handleToggleMemo(memo)}
                />
                <span>{memo.title}</span>
              </label>

              {memo.content && (
                <p className="memo-content">{memo.content}</p>
              )}
            </div>

            <div className="memo-card-actions">
              <button
                type="button"
                className="memo-edit-btn"
                onClick={() => handleEditMemo(memo)}
              >
                Edit
              </button>

              <button
                type="button"
                className="memo-delete-btn"
                onClick={() => handleDeleteMemo(memo.id)}
              >
                Delete
              </button>
            </div>
          </article>
        ))
      )}
    </div>
  </div>
)}


      {activeSection === "flights" && (
  <section className="section flight-section">
    <div className="section-header">
  <h2>✈️ Flight Information</h2>

  <button
    type="button"
    className="primary-button"
    onClick={() => {
      if (showJourneyForm) {
        setShowJourneyForm(false);
        setJourneyForm({
          ...emptyJourney,
          flights: [{ ...emptyJourney.flights[0] }],
        });
        setEditingJourneyId(null);
      } else {
        setJourneyForm({
          ...emptyJourney,
          flights: [{ ...emptyJourney.flights[0] }],
        });
        setEditingJourneyId(null);
        setShowJourneyForm(true);
      }
    }}
  >
    {showJourneyForm ? "Cancel" : "+ Add Journey"}
  </button>
</div>

{journeySaveMessage && (
  <div className="success-message">
    {journeySaveMessage}
  </div>
)}

{showJourneyForm && (
  <form
    id="journey-form"
    className="form flight-form"
    onSubmit={handleSaveJourney}
  >
    <div className="form-row">
      <div className="form-group">
        <label>Journey Type</label>
        <select
          name="journeyType"
          value={journeyForm.journeyType}
          onChange={handleJourneyChange}
        >
          <option value="Outbound">Outbound</option>
          <option value="Return">Return</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div className="form-group">
        <label>Journey Name</label>
        <input
          name="journeyName"
          value={journeyForm.journeyName}
          onChange={handleJourneyChange}
          placeholder="e.g. Kaohsiung → Iceland"
          required
        />
      </div>
    </div>

        {journeyForm.flights.map((flight, index) => (
  <div className="flight-segment-form" key={index}>
    <div className="flight-card-header">
      <h3>Flight {index + 1}</h3>

      {journeyForm.flights.length > 1 && (
        <button
          type="button"
          onClick={() => removeFlightSegment(index)}
        >
          Remove
        </button>
      )}
    </div>

    <div className="form-row">
      <div className="form-group">
        <label>Airline</label>
        <input
          name="airline"
          value={flight.airline}
          onChange={(event) =>
            handleJourneyFlightChange(index, event)
          }
          placeholder="e.g. Finnair"
        />
      </div>

      <div className="form-group">
        <label>Flight Number</label>
        <input
          name="flightNumber"
          value={flight.flightNumber}
          onChange={(event) =>
            handleJourneyFlightChange(index, event)
          }
          placeholder="e.g. AY100"
        />
      </div>
    </div>

    <div className="form-row">
      <div className="form-group">
        <label>Departure Airport</label>
        <input
          name="departureAirport"
          value={flight.departureAirport}
          onChange={(event) =>
            handleJourneyFlightChange(index, event)
          }
          placeholder="e.g. TPE"
          required
        />
      </div>

      <div className="form-group">
        <label>Arrival Airport</label>
        <input
          name="arrivalAirport"
          value={flight.arrivalAirport}
          onChange={(event) =>
            handleJourneyFlightChange(index, event)
          }
          placeholder="e.g. HEL"
          required
        />
      </div>
    </div>

    <div className="form-row">
      <div className="form-group">
        <label>Departure Time</label>
        <input
          type="datetime-local"
          name="departureTime"
          value={flight.departureTime}
          onChange={(event) =>
            handleJourneyFlightChange(index, event)
          }
        />
      </div>

      <div className="form-group">
        <label>Arrival Time</label>
        <input
          type="datetime-local"
          name="arrivalTime"
          value={flight.arrivalTime}
          onChange={(event) =>
            handleJourneyFlightChange(index, event)
          }
        />
      </div>
    </div>

    <div className="form-row">
      <div className="form-group">
        <label>Booking Reference</label>
        <input
          name="bookingReference"
          value={flight.bookingReference}
          onChange={(event) =>
            handleJourneyFlightChange(index, event)
          }
          placeholder="Booking reference"
        />
      </div>

      <div className="form-group">
        <label>Booking URL</label>
        <input
          type="url"
          name="bookingUrl"
          value={flight.bookingUrl}
          onChange={(event) =>
            handleJourneyFlightChange(index, event)
          }
          placeholder="https://..."
        />
      </div>
    </div>

    <div className="form-group">
      <label>Notes</label>
      <textarea
        name="note"
        value={flight.note}
        onChange={(event) =>
          handleJourneyFlightChange(index, event)
        }
        placeholder="Baggage allowance, check-in notes..."
      />
    </div>
  </div>
))}
<div className="flight-form-actions">
  <button
    type="button"
    className="secondary-button"
    onClick={addFlightSegment}
  >
    + Add Flight Segment
  </button>

  <button type="submit" className="primary-button">
    {editingJourneyId ? "Save Changes" : "Save Journey"}
  </button>
</div>

       </form>
)}

    <div className="flight-list">
  {flightJourneys.length === 0 ? (
    <p className="empty-state">
      No flight journeys yet. Add your first journey!
    </p>
  ) : (
    flightJourneys.map((journey) => (
      <article
        className={`flight-card journey-${journey.journeyType?.toLowerCase()}`}
        key={journey.id}
      >
        <div className="flight-card-header">
          <div>
            <span className={`flight-segment journey-type-${journey.journeyType?.toLowerCase()}`}>
              {journey.journeyType}
            </span>
            <h3>{journey.journeyName}</h3>
          </div>

          <div className="flight-actions">
            <button
              type="button"
              onClick={() => {
                handleEditJourney(journey);
                setShowJourneyForm(true);
              }}
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => handleDeleteJourney(journey.id)}
            >
              Delete
            </button>
          </div>
        </div>

        {journey.flights.map((flight, index) => (
          <div className="journey-flight-segment" key={flight.id}>
            <h4>Flight {index + 1}</h4>

            <div className="flight-route">
              <div>
                <strong>{flight.departureAirport}</strong>
                <p>
                  {flight.departureTime?.replace("T", " ").slice(0, 16) || "Time not set"}
                </p>
              </div>

              <div className="flight-route-line">
                <span>✈</span>
              </div>

              <div>
                <strong>{flight.arrivalAirport}</strong>
                <p>
                  {flight.arrivalTime?.replace("T", " ").slice(0, 16) || "Time not set"}
                </p>
              </div>
            </div>

            <div className="flight-details">
              {flight.airline && <p>Airline: {flight.airline}</p>}
              {flight.flightNumber && <p>Flight: {flight.flightNumber}</p>}

              {flight.bookingReference && (
                <p>Booking Reference: {flight.bookingReference}</p>
              )}

              {flight.bookingUrl && (
                <p>
                  <a href={flight.bookingUrl} target="_blank" rel="noreferrer">
                    Open Booking Website ↗
                  </a>
                </p>
              )}

              {flight.note && <p>Notes: {flight.note}</p>}
            </div>
          </div>
        ))}
      </article>
    ))
  )}
</div>
  </section>
)}

      {/* Expenses */}
{activeSection === "expenses" && (
  <section className="section">

        <div className="section-header">
          <div>
            <h2>💰 Expenses</h2>

            <p className="section-description">
              Track and split your trip expenses
            </p>
          </div>
        </div>

        {/* Add Expense */}
        <form
          className="form"
          onSubmit={handleCreateExpense}
        >
          <h3>Add Expense</h3>

          <div className="form-row">

            <div className="form-group">
              <label>Description</label>

              <input
                type="text"
                placeholder="e.g. Dinner"
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Amount</label>

              <input
                type="number"
                placeholder="e.g. 2000"
                min="0"
                value={amount}
                onChange={(event) =>
                  setAmount(event.target.value)
                }
                required
              />
            </div>

          </div>

          <div className="form-row">

            <div className="form-group">
              <label>Date</label>

              <input
                type="date"
                value={expenseDate}
                onChange={(event) =>
                  setExpenseDate(event.target.value)
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Paid By</label>

              <select
                value={paidByMemberId}
                onChange={(event) => {
                  const memberId = Number(event.target.value);

                  setPaidByMemberId(event.target.value);

                  if (memberId) {
                    setParticipantIds([memberId]);
                  } else {
                    setParticipantIds([]);
                  }
                }}
                required
              >
                <option value="">
                  Select member
                </option>

                {members.map((member) => (
                  <option
                    key={member.id}
                    value={member.id}
                  >
                    {member.name}
                  </option>
                ))}
              </select>
            </div>

          </div>

          <div className="form-group">
            <label>Split Between</label>

            <div className="participant-list">

              {members.map((member) => (
                <label
                  className="participant"
                  key={member.id}
                >
                  <input
                    type="checkbox"
                    checked={participantIds.includes(
                      member.id
                    )}
                    onChange={() =>
                      handleParticipantChange(
                        member.id
                      )
                    }
                  />

                  <span>{member.name}</span>
                </label>
              ))}

            </div>
          </div>

          <button
            type="submit"
            className="primary-button"
          >
            ＋ Add Expense
          </button>

        </form>

        {/* Expense List */}
        <div className="expense-list">

          {expenses.length === 0 ? (
            <p className="empty-message">
              No expenses yet.
            </p>
          ) : (
            expenses.map((expense) => (
              <div
                className="expense-card"
                key={expense.id}
              >
                <div>
                  <div className="expense-description">
                    {expense.description}
                  </div>

                  <div className="expense-meta">
                    {expense.date}
                    {" · "}
                    Paid by{expense.paidBy?.name}
                  </div>
                </div>

                <div className="expense-amount">
                  ${expense.amount}
                </div>
              </div>
            ))
          )}

        </div>

      </section>
    )}  
      {activeSection === "settlement" && (
  <section className="section">

        <div className="section-header">
            <div>
            <h2>💸 Settlement</h2>

            <p className="section-description">
                Here's how everyone can settle up
            </p>
            </div>
        </div>

        {settlements.length === 0 ? (

            <div className="settlement-empty">
            <div className="settlement-icon">
                🎉
            </div>

            <p>
                Everyone is settled up!
            </p>
            </div>

        ) : (

            <div className="settlement-list">

            {settlements.map((settlement, index) => (

                <div
                className="settlement-card"
                key={index}
                >

                <div className="settlement-members">

                    <span className="settlement-person">
                    {settlement.fromMemberName}
                    </span>

                    <span className="settlement-arrow">
                    →
                    </span>

                    <span className="settlement-person">
                    {settlement.toMemberName}
                    </span>

                </div>

                <div className="settlement-amount">
                    ${settlement.amount.toFixed(2)}
                </div>

                </div>

            ))}

            </div>

        )}
 </section>
)}
        {/* Itinerary */}


{activeSection === "itinerary" && (

<section className="section">

  <div className="section-header">
    <h2>Itinerary</h2>

    <button
      type="button"
      className="primary-button"
      onClick={() => {
        if (!showItineraryForm) {
          setEditingItineraryId(null);
          setItineraryDate(selectedDate);
          setItineraryTime("");
          setItineraryLocation("");
          setItineraryMapsUrl("");
          setItineraryNote("");
          setItineraryCost("");
          setShowItineraryForm(true);
        } else {
          setShowItineraryForm(false);
        }
      }}
    >
      {showItineraryForm ? "✕ Cancel" : "＋ Add Activity"}
    </button>
  </div>

  {/* AI Travel Assistant */}

<div className="ai-assistant-card">

  <div className="ai-assistant-info">
    <div className="ai-assistant-icon">
      ✨
    </div>

    <div>
      <h3>AI Travel Assistant</h3>
      <p>
        Let AI help you plan your perfect trip.
      </p>
    </div>
  </div>

  <button
    type="button"
    className="ai-generate-button"
    onClick={() => {
      setShowAiForm(!showAiForm);
      setAiError("");
    }}
  >
    ✨ Plan with AI
  </button>

</div>

{/* AI Planning Form */}

{showAiForm && (
  <div className="ai-form">

    <div className="ai-form-header">
      <h3>Plan Your Trip with AI</h3>
      <p>
        Tell us what kind of experience you are looking for.
      </p>
    </div>

    <div className="form-group">
      <label>Travel Budget</label>

      <input
        type="number"
        min="0"
        placeholder="Enter your total budget"
        value={aiBudget}
        onChange={(event) =>
          setAiBudget(event.target.value)
        }
      />
    </div>

    <div className="form-group">
      <label>Travel Preferences</label>

      <div className="ai-preference-list">

        {[
          "Nature & Scenery",
          "Food & Dining",
          "Culture & History",
          "Shopping",
          "Adventure",
          "Relaxation",
        ].map((preference) => (

          <label
            key={preference}
            className={`ai-preference-option ${
              aiPreferences.includes(preference)
                ? "selected"
                : ""
            }`}
          >
            <input
              type="checkbox"
              checked={aiPreferences.includes(preference)}
              onChange={(event) => {
                if (event.target.checked) {
                  setAiPreferences((prev) => [
                    ...prev,
                    preference,
                  ]);
                } else {
                  setAiPreferences((prev) =>
                    prev.filter(
                      (item) => item !== preference
                    )
                  );
                }
              }}
            />

            {preference}
          </label>

        ))}

      </div>
    </div>

    <div className="form-group">
      <label>Additional Requirements</label>

      <textarea
        value={aiExtraRequirements}
        onChange={(event) =>
          setAiExtraRequirements(event.target.value)
        }
        placeholder="e.g. I prefer scenic places, avoid crowded attractions..."
        rows="4"
      />
    </div>

    {aiError && (
      <p className="ai-error">
        {aiError}
      </p>
    )}

    <button
      type="button"
      className="ai-generate-button"
      disabled={isGenerating}
      onClick={handleGenerateAiItinerary}
    >
      {isGenerating
        ? "Generating..."
        : "✨ Generate Itinerary"}
    </button>

  </div>
)}

{/* AI Itinerary Preview */}
{aiItinerary.length > 0 && (
  <div className="ai-preview">
    <div className="ai-preview-header">
      <div>
        <h3>✨ AI Generated Itinerary</h3>
        <p>Review your itinerary before saving.</p>
      </div>

      <button
        type="button"
        className="secondary-button"
        onClick={() => setAiItinerary([])}
      >
        Discard
      </button>
    </div>

    <div className="ai-preview-list">
      {aiItinerary.map((item, index) => (
        <div className="ai-preview-item" key={index}>
          <h4>Activity {index + 1}</h4>

          <div className="form-row">
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                value={item.date || ""}
                onChange={(e) => {
                  const updated = [...aiItinerary];
                  updated[index].date = e.target.value;
                  setAiItinerary(updated);
                }}
              />
            </div>

            <div className="form-group">
              <label>Time</label>
              <input
                type="time"
                value={item.time || ""}
                onChange={(e) => {
                  const updated = [...aiItinerary];
                  updated[index].time = e.target.value;
                  setAiItinerary(updated);
                }}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              value={item.location || ""}
              onChange={(e) => {
                const updated = [...aiItinerary];
                updated[index].location = e.target.value;
                setAiItinerary(updated);
              }}
            />
          </div>

          <div className="form-group">
            <label>Google Maps URL</label>
            <input
              type="text"
              value={item.googleMapsUrl || ""}
              onChange={(e) => {
                const updated = [...aiItinerary];
                updated[index].googleMapsUrl = e.target.value;
                setAiItinerary(updated);
              }}
            />
          </div>

          <div className="form-group">
            <label>Note</label>
            <textarea
              rows="2"
              value={item.note || ""}
              onChange={(e) => {
                const updated = [...aiItinerary];
                updated[index].note = e.target.value;
                setAiItinerary(updated);
              }}
            />
          </div>

          <div className="form-group">
            <label>Cost</label>
            <input
              type="number"
              min="0"
              value={item.cost ?? 0}
              onChange={(e) => {
                const updated = [...aiItinerary];
                updated[index].cost = Number(e.target.value);
                setAiItinerary(updated);
              }}
            />
          </div>

          <button
            type="button"
            className="delete-button"
            onClick={() => {
              setAiItinerary((prev) =>
                prev.filter((_, i) => i !== index)
              );
            }}
          >
            Remove Activity
          </button>
        </div>
      ))}
    </div>
        <button
      type="button"
      className="ai-save-button"
      disabled={isGenerating}
      onClick={handleSaveAiItinerary}
    >
      {isGenerating
        ? "Saving..."
        : "Save Itinerary"}
    </button>
  </div>
  
)}



  {/* Day Selector */}

  {tripDates.length > 0 && (
  <div className="day-selector">

    <label htmlFor="day-select">
      Select Day
    </label>

    <select
      id="day-select"
      value={selectedDay}
      onChange={(event) => {
        setSelectedDay(Number(event.target.value));
        setShowItineraryForm(false);
      }}
    >
      {tripDates.map((date, index) => {

        const dateObject = new Date(`${date}T00:00:00`);

        return (
          <option
            key={date}
            value={index}
          >
            Day {index + 1} ·{" "}
            {dateObject.toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}
          </option>
        );

      })}
    </select>

  </div>
)}


  {/* Selected Day */}

  {selectedDate && (
    <div className="selected-day-title">

      <h3>
        Day {selectedDay + 1}
      </h3>

      <span>
        {new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
          "en-US",
          {
            weekday: "long",
            month: "long",
            day: "numeric",
          }
        )}
      </span>

    </div>
  )}


  {/* Add Itinerary Form */}

  {showItineraryForm && (
    <form
  className="form"
  onSubmit={
    editingItineraryId
      ? handleUpdateItinerary
      : handleCreateItinerary
  }
>
  <h3>
    {editingItineraryId
      ? "Edit Activity"
      : "Add Activity"}
  </h3>

      <div className="form-row">

        <div className="form-group">
          <label>Date</label>

          <input
            type="date"
            value={itineraryDate}
            onChange={(event) =>
              setItineraryDate(event.target.value)
            }
            required
          />
        </div>


        <div className="form-group">
          <label>Time</label>

          <input
            type="time"
            value={itineraryTime}
            onChange={(event) =>
              setItineraryTime(event.target.value)
            }
            required
          />
        </div>

      </div>


      <div className="form-group">
        <label>Location</label>

        <input
          type="text"
          placeholder="e.g. Blue Lagoon"
          value={itineraryLocation}
          onChange={(event) =>
            setItineraryLocation(event.target.value)
          }
          required
        />
      </div>


      <div className="form-group">
        <label>Google Maps Link</label>

        <input
          type="url"
          placeholder="https://maps.google.com/..."
          value={itineraryMapsUrl}
          onChange={(event) =>
            setItineraryMapsUrl(event.target.value)
          }
        />
      </div>


      <div className="form-group">
        <label>Note</label>

        <input
          type="text"
          placeholder="e.g. Remember to bring swimsuit"
          value={itineraryNote}
          onChange={(event) =>
            setItineraryNote(event.target.value)
          }
        />
      </div>


      <div className="form-group">
        <label>Cost</label>

        <input
          type="number"
          placeholder="e.g. 120"
          min="0"
          step="0.01"
          value={itineraryCost}
          onChange={(event) =>
            setItineraryCost(event.target.value)
          }
        />
      </div>


      <button
  type="submit"
  className="primary-button"
>
  {editingItineraryId
    ? "Save Changes"
    : "＋ Add Activity"}
</button>

{editingItineraryId && (
  <button
    type="button"
    className="secondary-button"
    onClick={() => {
      setEditingItineraryId(null);
      setShowItineraryForm(false);

      setItineraryDate("");
      setItineraryTime("");
      setItineraryLocation("");
      setItineraryMapsUrl("");
      setItineraryNote("");
      setItineraryCost("");
    }}
  >
    Cancel
  </button>
)}

    </form>
  )}


  {/* Itinerary List */}

<div className="itinerary-list">

  {selectedItineraries.length === 0 ? (

    <p className="empty-message">
      No activities planned for this day.
    </p>

  ) : (

    
selectedItineraries.map((itinerary) => (
  <div className="itinerary-card" key={itinerary.id}>

    <div className="itinerary-timeline">
      <div className="itinerary-time">
        {itinerary.time?.slice(0, 5) || "--:--"}
      </div>
      <div className="itinerary-timeline-line" />
    </div>

    <div className="itinerary-content">

      <div className="itinerary-card-header">
        <div className="itinerary-location">
          {itinerary.location}
        </div>

        <div className="itinerary-cost">
          ${Number(itinerary.cost || 0).toFixed(2)}
        </div>
      </div>

      {itinerary.note && (
        <div className="itinerary-note">
          {itinerary.note}
        </div>
      )}

      {itinerary.googleMapsUrl && (
        <a
          href={itinerary.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="maps-link"
        >
          <icon name="map-pin" />
          Open in Google Maps
          <span>↗</span>
        </a>
      )}

      <div className="itinerary-actions">
        <button
          type="button"
          className="edit-button"
          onClick={() => handleEditItinerary(itinerary)}
        >
          <icon name="pencil" />
          Edit
        </button>

        <button
          type="button"
          className="delete-button"
          onClick={() => handleDeleteItinerary(itinerary.id)}
        >
          <icon name="trash-2" />
          Delete
        </button>
      </div>

    </div>
  </div>
))


  )}

</div>

</section>
)}

{toast && (
  <div className="photo-toast">
    {toast}
  </div>
)}

{activeSection === "photos" && (
  <section className="photos-section">
    <div className="section-header">
      <div>
        <h2>📸 Travel Photos</h2>
        <p>Keep your favorite memories from this trip.</p>
      </div>
    </div>

    {/* Upload Form */}
    {/* Photo Folders */}
<div className="photo-folders-section">
  <div className="photo-folders-header">
    <h3>📁 Photo Folders</h3>

    <button
      type="button"
      onClick={() => setShowFolderForm(!showFolderForm)}
    >
      + New Folder
    </button>
  </div>

  {showFolderForm && (
    <div className="folder-create-form">
      <input
        type="text"
        placeholder="Enter folder name..."
        value={folderName}
        onChange={(event) => setFolderName(event.target.value)}
      />

      <button type="button" onClick={handleCreateFolder}>
        Create
      </button>

      <button
        type="button"
        onClick={() => {
          setShowFolderForm(false);
          setFolderName("");
        }}
      >
        Cancel
      </button>
    </div>
  )}

  <div className="photo-folder-list">
    
    <button
      type="button"
      className={`photo-folder-item ${
        selectedFolderId === null ? "active" : ""
      }`}
      onClick={() => setSelectedFolderId(null)}
    >
      <span>📂 Uncategorized</span>
      <span className="folder-photo-count">
        {getFolderPhotoCount(null)}
      </span>
    </button>


    {photoFolders.map((folder) => (
      <div className="photo-folder-item-wrapper" key={folder.id}>
        <button
          type="button"
          className={`photo-folder-item ${
            selectedFolderId === folder.id ? "active" : ""
          }`}
          onClick={() => setSelectedFolderId(folder.id)}
        >
          <span>📁 {folder.name}</span>
          <span className="folder-photo-count">
            {getFolderPhotoCount(folder.id)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleRenameFolder(folder.id)}
          title="Rename folder"
        >
          ✏️
        </button>

        <button
          type="button"
          onClick={() => handleDeleteFolder(folder.id)}
          title="Delete folder"
        >
          🗑️
        </button>
      </div>
    ))}
  </div>
</div>
    <form
      className="photo-upload-form"
      onSubmit={handlePhotoUpload}
    >
      <h3>Upload a Photo</h3>

      <div className="form-group">
        <label>Select Photo</label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={(event) =>
            setSelectedFile(event.target.files?.[0] || null)
          }
          required
        />
      </div>
      <div className="form-group">
  <label>Save to Folder</label>
  <select
    value={selectedFolderId ?? ""}
    onChange={(event) =>
      setSelectedFolderId(
        event.target.value === ""
          ? null
          : Number(event.target.value)
      )
    }
  >
    <option value="">Uncategorized</option>

    {photoFolders.map((folder) => (
      <option key={folder.id} value={folder.id}>
        {folder.name}
      </option>
    ))}
  </select>
</div>

      <div className="form-group">
        <label>Caption</label>
        <input
          type="text"
          placeholder="Add a caption..."
          value={photoCaption}
          onChange={(event) =>
            setPhotoCaption(event.target.value)
          }
        />
      </div>

      <button type="submit" disabled={uploadingPhoto}>
        {uploadingPhoto ? "Uploading..." : "Upload Photo"}
      </button>
    </form>

    {/* Photo Gallery */}
    <div className="photo-gallery">
      <h3>
        {currentFolderName}
        <span className="gallery-photo-count">
          {filteredPhotos.length}
        </span>
      </h3>


      {filteredPhotos.length === 0 ? (
        <p className="empty-photos">
          No photos in this folder yet. Upload your first travel memory!
        </p>
      ) : (
        <div className="photo-grid">
      {filteredPhotos.map((photo) => (
            <div className="photo-card" key={photo.id}>
              {photoUrls[photo.id] && (
                <img
                  src={photoUrls[photo.id]}
                  alt={photo.caption || "Travel photo"}
                  onClick={() => setSelectedPhoto(photo)}
                  className="gallery-photo"
                />
              )}

              
            <div className="photo-card-info">
              {editingPhotoId === photo.id ? (
                <div className="photo-caption-edit">
                  <input
                    type="text"
                    value={editingCaption}
                    onChange={(event) => setEditingCaption(event.target.value)}
                    placeholder="Enter photo name"
                  />

                  
                  <button
                    type="button"
                    onClick={() => handleSaveCaption(photo.id)}
                    disabled={savingCaption}
                  >
                    {savingCaption ? "Saving..." : "Save"}
                  </button>


                  <button
                    type="button"
                    onClick={() => {
                      setEditingPhotoId(null);
                      setEditingCaption("");
                    }}
                    disabled={savingCaption}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="photo-caption-display">
                  <p>{photo.caption || "Untitled photo"}</p>
                  <button
                    type="button"
                    onClick={() => handleEditCaption(photo)}
                  >
                    Edit
                  </button>
                </div>
              )}

              <div className="photo-card-actions">
                <select
                  value={photo.folderId ?? ""}
                  onChange={(event) => {
                    const folderId =
                      event.target.value === ""
                        ? null
                        : Number(event.target.value);

                    handleMovePhoto(photo.id, folderId);
                  }}
                  aria-label="Move photo to folder"
                >
                  <option value="">Uncategorized</option>

                  {photoFolders.map((folder) => (
                    <option key={folder.id} value={folder.id}>
                      {folder.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="delete-photo-btn"
                  onClick={() => handleDeletePhoto(photo.id)}
                >
                  Delete
                </button>
              </div>
            </div>

            </div>
          ))}
        </div>
      )}
    </div>
  </section>
  
)}
{selectedPhoto && (
  <div
    className="photo-lightbox"
    onClick={() => setSelectedPhoto(null)}
  >
    <div
      className="photo-lightbox-content"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        className="lightbox-close"
        onClick={() => setSelectedPhoto(null)}
      >
        ×
      </button>
      {filteredPhotos.length > 1 && (
        <button
          type="button"
          className="lightbox-nav prev"
          onClick={() => {
            const currentIndex = filteredPhotos.findIndex(
                (photo) => photo.id === selectedPhoto.id
              );

              const prevIndex =
                (currentIndex - 1 + filteredPhotos.length) %
                filteredPhotos.length;

              setSelectedPhoto(filteredPhotos[prevIndex]);
            }}
          >
          ‹
        </button>
      )}
      <img
        src={photoUrls[selectedPhoto.id]}
        alt={selectedPhoto.caption || "Travel photo"}
      />
      {filteredPhotos.length > 1 && (
        <button
          type="button"
          className="lightbox-nav next"
          onClick={() => {
            const currentIndex = filteredPhotos.findIndex(
              (photo) => photo.id === selectedPhoto.id
            );

            const nextIndex =
              (currentIndex + 1) % filteredPhotos.length;

            setSelectedPhoto(filteredPhotos[nextIndex]);
          }}
        >
          ›
        </button>
      )}
<div className="lightbox-actions">
  <p>{selectedPhoto.caption || "Untitled photo"}</p>

  <a
    href={photoUrls[selectedPhoto.id]}
    download={`travel-photo-${selectedPhoto.id}.jpg`}
    className="download-photo-btn"
  >
    ↓ Download
  </a>
</div>
    </div>
  </div>
)}
    </div>
  );
}

export default TripDetail;