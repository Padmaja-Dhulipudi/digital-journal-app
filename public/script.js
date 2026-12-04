
const form = document.getElementById("journalForm");
const entriesContainer = document.getElementById("entries");

async function loadEntries() {
    try {
        const response = await fetch("/api/entries");

        if (!response.ok) {
            throw new Error("Could not load entries");
        }

        const entries = await response.json();

        entriesContainer.innerHTML = "";

        entries.forEach(entry => {
            const div = document.createElement("div");
            div.className = "entry";

            const title = document.createElement("h3");
            title.textContent = entry.title;

            const content = document.createElement("p");
            content.textContent = entry.content;

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.onclick = () => editEntry(entry);

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.onclick = () => deleteEntry(entry._id);

            div.append(title, content, editButton, deleteButton);
            entriesContainer.appendChild(div);
        });
    } catch (error) {
        entriesContainer.textContent = "Unable to load entries. Please try again.";
    }
}

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const content = document.getElementById("content").value.trim();

    if (!title || !content) return;

    try {
        const response = await fetch("/api/entries", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ title, content })
        });

        if (!response.ok) {
            throw new Error("Could not save entry");
        }

        form.reset();
        loadEntries();
    } catch (error) {
        alert("Unable to save entry. Please try again.");
    }
});

async function deleteEntry(id) {
    if (!confirm("Delete this journal entry?")) return;

    try {
        const response = await fetch(`/api/entries/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error();

        loadEntries();
    } catch (error) {
        alert("Unable to delete entry.");
    }
}

async function editEntry(entry) {
    const newTitle = prompt("Edit title:", entry.title);
    if (newTitle === null) return;

    const newContent = prompt("Edit content:", entry.content);
    if (newContent === null) return;

    if (!newTitle.trim() || !newContent.trim()) {
        alert("Title and content cannot be empty.");
        return;
    }

    try {
        const response = await fetch(`/api/entries/${entry._id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: newTitle.trim(),
                content: newContent.trim()
            })
        });

        if (!response.ok) throw new Error();

        loadEntries();
    } catch (error) {
        alert("Unable to update entry.");
    }
}

loadEntries();
