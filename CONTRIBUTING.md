# Contributing to Surplus Network

## English

**Step 1 — Clone the repository (first time only)**

```bash
git clone https://github.com/FancyPhoenix/surplus_network.git
cd surplus_network
```

**Set up Node.js using `.nvmrc`**

[`.nvmrc`](.nvmrc) specifies the Node.js version range for this project. It currently contains `26`, so `node --version` should show a version starting with `v26.`

On macOS, Linux, or Windows with WSL, install `nvm` if needed and reopen your terminal. [Official nvm installation guide](https://github.com/nvm-sh/nvm#installing-and-updating)

From the cloned repository folder, run these commands. `nvm install` reads `.nvmrc` and installs a matching Node.js version. `nvm use` selects it in the current terminal. Run `nvm use` again when you start work in a new terminal.

```bash
nvm install
nvm use
node --version
```

On Windows without WSL, open `.nvmrc`, install a matching version with the Windows installer, then open a new terminal and verify with `node --version`. [Official Node.js downloads](https://nodejs.org/en/download)

Once the version matches, run these commands from the repository folder.

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. Press `Ctrl+C` to stop the dev server.

**Step 2 — Get the latest code**

```bash
git switch main
git pull --ff-only origin main
```

**Step 3 — Create a branch and start your work**

Name your branch `type/short-task-description`. Choose the prefix that matches your task, then describe what you’re changing in a few lowercase words separated by hyphens.

- `feature/` for new functionality, for example `feature/add-product-search`
- `fix/` for a bug fix, for example `fix/checkout-total-rounding`
- `chore/` for maintenance, for example `chore/update-eslint-config`

Replace `<your-branch-name>` (including the angle brackets) with the name you chose for your task.

```text
git switch -c <your-branch-name>
```

Once Git switches to your new branch, start making your changes there.

**Step 4 — Check your changes**

```bash
npm ci
npm run lint
npx --no-install next typegen && npx --no-install tsc --noEmit
npm run build
```

Fix any failures before opening the PR. If you changed a page or user flow, run `npm run dev` and test the affected behavior in your browser.

**Step 5 — Review and commit**

```bash
git status --short
git diff
git add src/app/page.tsx
git diff --cached
git commit -m "Add navigation bar"
```

Replace the example path and commit message with your own. Keep the commit focused. If you changed dependencies, include `package-lock.json`. Keep secrets, `.env` files, and `.next/` out of the commit.

**Step 6 — Push your branch**

```bash
git push -u origin HEAD
```

This pushes your current branch to GitHub under the same name.

**Step 7 — Open the pull request on GitHub**

- Set **base** to `main` and **compare** to your branch.
- Give the PR a clear title. Describe what changed, why, and how to verify it. Link the related issue if there is one.
- Include a screenshot or recording for visible UI changes. Mention any setup reviewers need.
- Request a review and check GitHub Actions before merging.

## မြန်မာဘာသာ

**အဆင့် ၁ — Repository ကို clone လုပ်ပါ (ပထမအကြိမ်သာ)**

```bash
git clone https://github.com/FancyPhoenix/surplus_network.git
cd surplus_network
```

**`.nvmrc` အတိုင်း Node.js version သတ်မှတ်ပါ**

[`.nvmrc`](.nvmrc) ဖိုင်မှာ ဒီ project အတွက် သုံးရမယ့် Node.js version ကို သတ်မှတ်ထားပါတယ်။ လက်ရှိမှာ `26` လို့ သတ်မှတ်ထားတာကြောင့် `node --version` ရလဒ်က `v26.` နဲ့ စရပါမယ်။

macOS၊ Linux သို့မဟုတ် Windows မှာ WSL သုံးနေရင် `nvm` မရှိသေးပါက အရင် install လုပ်ပြီး terminal ကို ပြန်ဖွင့်ပါ။ [nvm တရားဝင် install လမ်းညွှန်](https://github.com/nvm-sh/nvm#installing-and-updating)

Clone လုပ်ထားတဲ့ repository folder ထဲမှာ အောက်က command တွေကို run ပါ။ `nvm install` က `.nvmrc` ကို ဖတ်ပြီး ကိုက်ညီတဲ့ Node.js version ကို install လုပ်ပေးပါတယ်။ `nvm use` က လက်ရှိ terminal မှာ အဲဒီ version ကို ရွေးပေးပါတယ်။ Terminal အသစ်ဖွင့်ပြီး အလုပ်စတိုင်း `nvm use` ကို ပြန် run ပါ။

```bash
nvm install
nvm use
node --version
```

Windows မှာ WSL မသုံးရင် `.nvmrc` ဖိုင်ကို ဖွင့်ကြည့်ပြီး ကိုက်ညီတဲ့ version ကို Windows installer နဲ့ install လုပ်ပါ။ ပြီးရင် terminal အသစ်ဖွင့်ပြီး `node --version` နဲ့ စစ်ပါ။ [Node.js တရားဝင် download စာမျက်နှာ](https://nodejs.org/en/download)

Version ကိုက်ညီပြီဆိုရင် repository folder ထဲမှာ အောက်က command တွေကို run ပါ။

```bash
npm ci
npm run dev
```

`http://localhost:3000` ကို ဖွင့်ပါ။ Dev server ကို ရပ်ရန် `Ctrl+C` နှိပ်ပါ။

**အဆင့် ၂ — နောက်ဆုံး code ကို ရယူပါ**

```bash
git switch main
git pull --ff-only origin main
```

**အဆင့် ၃ — Branch အသစ် ဖန်တီးပြီး အလုပ်စပါ**

Branch နာမည်ကို `type/short-task-description` ပုံစံနဲ့ ပေးပါ။ ကိုယ့်အလုပ်နဲ့ ကိုက်ညီတဲ့ prefix ကို ရွေးပြီး `/` နောက်မှာ ဘာပြောင်းမယ်ဆိုတာ အင်္ဂလိပ်စာလုံးအသေးနဲ့ အတိုချုံးရေးပါ။ စကားလုံးတွေကို `-` နဲ့ ခွဲပါ။

- လုပ်ဆောင်ချက်အသစ် ထည့်ရင် `feature/` ကို သုံးပါ။ ဥပမာ `feature/add-product-search`
- Bug ပြင်ရင် `fix/` ကို သုံးပါ။ ဥပမာ `fix/checkout-total-rounding`
- ပြုပြင်ထိန်းသိမ်းမှုအတွက် `chore/` ကို သုံးပါ။ ဥပမာ `chore/update-eslint-config`

အောက်က command မှာ `<your-branch-name>` နေရာကို `<` နဲ့ `>` အပါအဝင် ဖျက်ပြီး ကိုယ့်အလုပ်အတွက် ရွေးထားတဲ့ branch နာမည် ထည့်ပါ။

```text
git switch -c <your-branch-name>
```

Git က branch အသစ်ကို ပြောင်းပေးပြီးတာနဲ့ ကိုယ်လုပ်ရမယ့် အပြောင်းအလဲတွေကို အဲဒီ branch မှာ စလုပ်ပါ။

**အဆင့် ၄ — ကိုယ်ပြောင်းထားတာတွေကို စစ်ဆေးပါ**

```bash
npm ci
npm run lint
npx --no-install next typegen && npx --no-install tsc --noEmit
npm run build
```

စစ်ဆေးမှု မအောင်မြင်ပါက PR မဖွင့်ခင် ပြင်ပါ။ စာမျက်နှာ သို့မဟုတ် အသုံးပြုမှုအဆင့်တွေ ပြောင်းထားလျှင် `npm run dev` နဲ့ ဖွင့်ပြီး ပြောင်းထားတဲ့ အပိုင်းကို browser မှာ စမ်းသပ်ပါ။

**အဆင့် ၅ — ပြောင်းလဲမှုတွေကို စစ်ပြီး commit လုပ်ပါ**

```bash
git status --short
git diff
git add src/app/page.tsx
git diff --cached
git commit -m "Add navigation bar"
```

နမူနာ file path နဲ့ commit message နေရာမှာ ကိုယ်ပြင်ထားတာကို ထည့်ပါ။ သက်ဆိုင်တဲ့ ပြောင်းလဲမှုတွေကိုပဲ commit လုပ်ပါ။ Dependency ပြောင်းထားလျှင် `package-lock.json` ကိုပါ ထည့်ပါ။ လျှို့ဝှက်အချက်အလက်၊ `.env` ဖိုင်တွေနဲ့ `.next/` ကို commit ထဲ မထည့်ပါနဲ့။

**အဆင့် ၆ — Branch ကို push လုပ်ပါ**

```bash
git push -u origin HEAD
```

ဒီ command က လက်ရှိ branch ကို နာမည်အတိုင်း GitHub ပေါ် push လုပ်ပေးပါတယ်။

**အဆင့် ၇ — GitHub မှာ Pull Request ဖွင့်ပါ**

- **base** ကို `main`၊ **compare** ကို ကိုယ့် branch အဖြစ် ရွေးပါ။
- PR ခေါင်းစဉ်ကို ရှင်းရှင်းလင်းလင်း ရေးပါ။ ဘာပြောင်းထားလဲ၊ ဘာကြောင့် ပြောင်းလဲ၊ ဘယ်လို စစ်ဆေးရမလဲ ဆိုတာ ရေးပါ။ သက်ဆိုင်ရာ issue ရှိလျှင် link ထည့်ပါ။
- မြင်သာတဲ့ UI ပြောင်းလဲမှုတွေအတွက် screenshot သို့မဟုတ် screen recording ထည့်ပါ။ Reviewer အတွက် လိုအပ်တဲ့ setup ရှိလျှင် ဖော်ပြပါ။
- Review တောင်းပြီး merge မလုပ်ခင် GitHub Actions ရလဒ်ကို စစ်ပါ။
