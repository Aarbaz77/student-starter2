# Two-page PHP app template

A small web app you can copy and adapt. Page 1 lists items, page 2 adds one, and PHP saves them in a JSON file. GitHub tests every change and Wasmer Edge hosts it.

## 1. What you need

- **PHP 8.0 or later.** Check with `php -v`. On Windows you can install it with `winget install PHP.PHP.8.3`, then open a new terminal.
- **A code editor**, such as Visual Studio Code.
- **Git** and a **GitHub account**. GitHub Desktop is fine.
- **A Wasmer account**, for the live version only.

## 2. Run it on your computer

1. Open a terminal in the `app` folder.
2. Start the server:

```
php -S localhost:8000
```

3. Open http://localhost:8000 in your browser.
4. Press Ctrl+C in the terminal to stop.

**Using WAMP, MAMP or AMPPS?** Use the command above, not Apache, which could let visitors download the `data` folder. If `php` is not recognised, add the PHP folder from your installation to your PATH, or install PHP separately.

## 3. How it works

1. The browser loads a page from `app`.
2. `app.js` calls `api.php` using `fetch()`.
3. `api.php` reads or writes `data/data.json` and replies in JSON.
4. `app.js` updates the page.

## 4. Files

| File | What it does | Change it? |
|---|---|---|
| `app/index.html` | Page 1: the list | Yes |
| `app/index.php` | Opens `index.html`. Wasmer needs it | No |
| `app/add.html` | Page 2: the form | Yes |
| `app/app.js` | Talks to PHP and updates the page | Yes |
| `app/style.css` | Your styles | Yes |
| `app/api.php` | Checks and saves data | Yes |
| `data/data.json` | Starting data | Yes |
| `test.sh` | Automatic checks | Add checks |
| `app.yaml` | App name, owner and storage | Name and owner only |
| `wasmer.toml` | Only for the optional token route | No |
| `.github/workflows/ci.yml` | Runs the checks, plus an optional deploy | No |

Browsers can only reach files in `app`. The `data` folder sits outside it, so nobody can download your data file. Never put private files in `app`.

## 5. The API

| Request | What it does | Success | Errors |
|---|---|---|---|
| `GET api.php` | List all items | 200 | 500 |
| `POST api.php` | Add an item | 201 | 422 if the name is empty |
| `DELETE api.php?id=1` | Delete item 1 | 200 | 404 if it does not exist |

An item looks like this:

```
{ "id": 1, "name": "Example item", "details": "Some text" }
```

## 6. Make it your own

Search every file for `CHANGE`. Start with the page titles, app name and headings.

### Example: add a quantity field

**Step 1.** In `add.html`, add this above the Save button:

```
<label class="form-label" for="quantity">Quantity</label>
<input class="form-control mb-3" id="quantity" type="number" min="0" value="1">
```

**Step 2.** In `app.js`, add one line inside `const item = { ... }`:

```
quantity: document.getElementById('quantity').value,
```

**Step 3.** In `api.php`, read the value below the `$details` line:

```
$quantity = max(0, (int) ($input['quantity'] ?? 0));
```

Then add it to the `$item` array:

```
'quantity' => $quantity,
```

**Step 4.** To show it, change the `text.textContent` line in `app.js`:

```
text.textContent = `${item.name} (${item.quantity ?? 0})`;
```

The field names must match in all three files. Items saved earlier have no quantity, so they show 0.

## 7. Test your changes

Keep the server running. In a second terminal, in the project folder (Git Bash on Windows):

```
bash test.sh http://localhost:8000
```

Every line should say `PASS`. Also try the app in the browser: add an item, reload, then delete it.

Testing locally changes `data/data.json`. Tidy it before you commit.

## 8. Put it on GitHub

1. Create a repository with these files at its **top level**, not inside another folder.
2. Check that `.github/workflows/ci.yml` is there. Folders starting with a dot may be hidden.
3. Commit and push to the `main` branch.
4. Open the **Actions** tab. The `test` job should turn green.

In a team, work on a feature branch and open a pull request. The tests run before you merge.

## 9. Deploy it

Push your code to GitHub first. Create an account at https://wasmer.io, then import your repository from GitHub.

In `app.yaml`, set `name` to the same value as **Project link**. Remove the `#` before `owner` and add your Wasmer username. Commit and push.

On the **Configure your app** screen, use these settings:

| Setting | Value |
|---|---|
| Branch | `main` |
| Owner | Your Wasmer username |
| Project link | A unique name, such as `my-team-app` |
| Project preset | `php` |
| PHP Version | `8.3` |
| PHP Architecture | `32-bit` |
| Start Command | Off |
| Build Command | Off |
| Install Command | Off |
| Environment variables | Add none: `app.yaml` sets `DATA_FILE` |
| Enable Database | Off |

Click **Deploy**. Leave the commands off: Wasmer recognises a PHP app from `app/index.php` and works out how to start it. That file only opens `index.html`, so edit the HTML page and leave `index.php` alone. After this, every push to `main` deploys automatically, even if a GitHub test fails.

### Optional: deploy with a token

Not needed for the steps above. The `deploy` job in `ci.yml` is skipped unless you add a `WASMER_TOKEN` repository secret. Follow the optional section of the tutorial, and use this instead of automatic deployment, not as well as it. Treat the token like a password.

### Check that your data survives

Add an item on the live site. Make a small change, push it, and wait for the deployment. The change should appear **and** the item should still be there.

The live data is kept on a storage volume. Editing `data.json` after the first deployment does not change the live data.

## 10. If something goes wrong

| Problem | Likely cause and fix |
|---|---|
| `php` is not recognised | PHP is not on your PATH. Reopen the terminal after installing. |
| Page not found | Check you started the server inside `app`. Capital letters matter on the live server. |
| List is empty or shows an error | Open the browser developer tools (F12) and check the Console and Network tabs. |
| `api.php` gives 500 | Read the server terminal. Check that `data.json` exists and can be written. |
| Saving gives 422 | A required field is empty. |
| Data looks broken | Check `data.json` is valid JSON: no comments or trailing commas. |
| Port 8000 is in use | Use another port, such as `localhost:8001`, in both commands. |
| Actions tab shows nothing | Check the workflow file location and that you pushed to `main`. |
| Deploy fails | Read the Wasmer or Actions log. Check the settings in section 9, `name` and `owner`. |

## 11. Safety

- Never put a token or password in your code, or paste it into a chat.
- Anyone with the live link can add and delete items. Do not store personal data.
- Keep `textContent` when showing user input. Using `innerHTML` can let someone inject code.
- This is a learning template. It has no login.

## 12. Before you submit

- [ ] Every `CHANGE` comment has been dealt with.
- [ ] Both pages work on a narrow (phone) screen.
- [ ] `test.sh` passes.
- [ ] The Actions tab is green.
- [ ] The live link works and data survives a redeploy.
- [ ] No tokens, passwords or personal data are in the repository.
