// The front end for both pages.
// Both pages load this file. Each section runs only if its element is on the page.

// Send a request to the PHP backend and return the JSON reply.
// 'async' and 'await' let us wait for the server without freezing the page.
async function api(url, options) {
    const response = await fetch(url, options);
    const data = await response.json();
    // ok is false for error codes such as 404 or 422.
    if (!response.ok) {
        throw new Error(data.error);
    }
    return data;
}

// Show an error message in the red box at the top of the page.
function showError(error) {
    const box = document.getElementById('message');
    box.textContent = error.message;
    box.classList.remove('d-none');
}

// ----- Page 1: list the items -----
const list = document.getElementById('list');

// Fetch the items and rebuild the list on screen.
async function showItems() {
    const items = await api('api.php');
    // Clear the old rows first, so nothing appears twice.
    list.replaceChildren();

    for (const item of items) {
        // CHANGE: choose what each row shows.
        // textContent (not innerHTML) stops users injecting code into your page.
        const text = document.createElement('span');
        text.textContent = item.details ? `${item.name}: ${item.details}` : item.name;

        const button = document.createElement('button');
        button.className = 'btn btn-sm btn-outline-danger';
        button.textContent = 'Delete';
        // Delete this item, then reload the list.
        button.onclick = async () => {
            try {
                await api(`api.php?id=${item.id}`, { method: 'DELETE' });
                await showItems();
            } catch (error) {
                showError(error);
            }
        };

        // Build the row and add it to the page.
        const row = document.createElement('li');
        row.className = 'list-group-item d-flex justify-content-between align-items-center';
        row.append(text, button);
        list.append(row);
    }
}

if (list) {
    showItems().catch(showError);
}

// ----- Page 2: add an item -----
const form = document.getElementById('add-form');

if (form) {
    form.addEventListener('submit', async (event) => {
        // Stop the browser reloading the page; we send the data ourselves.
        event.preventDefault();
        // CHANGE: send your own fields.
        const item = {
            name: document.getElementById('name').value,
            details: document.getElementById('details').value,
        };
        try {
            // JSON.stringify turns the object into text that PHP can read.
            await api('api.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item),
            });
            // Saved: go back to the list.
            window.location.href = 'index.html';
        } catch (error) {
            showError(error);
        }
    });
}
