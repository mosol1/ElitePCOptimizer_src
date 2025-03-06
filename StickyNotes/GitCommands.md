# GitCommands

---

### **Git Cheat Sheet**

#### **1. Create a New Branch**
```bash
git checkout -b feature/your-feature-name
```
- Replace `your-feature-name` with a descriptive name for your feature (e.g., `feature/user-auth`).

---

#### **2. Switch to an Existing Branch**
```bash
git checkout branch-name
```
- Replace `branch-name` with the name of the branch you want to switch to.

---

#### **3. Push a New Branch to GitHub**
```bash
git push -u origin feature/your-feature-name
```
- The `-u` flag sets the upstream branch, so future pushes can be done with just `git push`.

---

#### **4. Push Changes to an Existing Branch**
```bash
git add .
git commit -m "Your commit message"
git push origin branch-name
```
- Replace `branch-name` with the name of the branch you're working on.

---

#### **5. Update Your Local Branch**
```bash
git pull origin branch-name
```
- Pull the latest changes from the remote branch to your local branch.

---

#### **6. Merge a Branch into `main`**
1. Switch to the `main` branch:
   ```bash
   git checkout main
   ```

2. Pull the latest changes from `main`:
   ```bash
   git pull origin main
   ```

3. Merge your feature branch into `main`:
   ```bash
   git merge feature/your-feature-name
   ```

4. Push the updated `main` branch to GitHub:
   ```bash
   git push origin main
   ```

---

#### **7. Create a Pull Request on GitHub**
1. Go to your GitHub repository.
2. Click **Pull Requests** > **New Pull Request**.
3. Select your feature branch as the source and `main` as the target.
4. Review changes and click **Create Pull Request**.
5. Merge the Pull Request on GitHub.

---

#### **8. Delete a Local Branch**
```bash
git branch -d branch-name
```
- Replace `branch-name` with the name of the branch you want to delete.

---

#### **9. Delete a Remote Branch**
```bash
git push origin --delete branch-name
```
- Replace `branch-name` with the name of the branch you want to delete on GitHub.

---

#### **10. Check Branch Status**
```bash
git status
```
- See which branch you're on and any uncommitted changes.

---

#### **11. List All Branches**
```bash
git branch -a
```
- Lists all local and remote branches.

---

### **Quick Workflow Example**
1. Create a new branch:
   ```bash
   git checkout -b feature/new-feature
   ```

2. Make changes, stage, and commit:
   ```bash
   git add .
   git commit -m "Add new feature"
   ```

3. Push the branch to GitHub:
   ```bash
   git push -u origin feature/new-feature
   ```

4. Merge into `main`:
   ```bash
   git checkout main
   git pull origin main
   git merge feature/new-feature
   git push origin main
   ```

5. Clean up:
   ```bash
   git branch -d feature/new-feature
   git push origin --delete feature/new-feature
   ```

---
