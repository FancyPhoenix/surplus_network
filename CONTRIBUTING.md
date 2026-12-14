# Contributing to Surplus Network

## English

**Step 1 — Clone the repository and set up the local database**

```bash
git clone https://github.com/FancyPhoenix/surplus_network.git
cd surplus_network
nvm install
npm ci
cp .env.example .env.local
# Open Docker Desktop and wait for it to start.
npm run db:setup
npm run dev
```

**Step 2 — Get the latest code**

```bash
git switch main
git pull --ff-only origin main
nvm use
npm ci
test -f .env.local || cp .env.example .env.local
# Open Docker Desktop and wait for it to start.
npm run db:setup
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

**Local database workflow**

```bash
npm run db:reset
npm run db:generate
npm run db:migrate:local
```

**Drizzle Studio**

```bash
npm run db:studio
```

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
git commit -m "<your-commit-message>"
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

**အဆင့် ၁ — Repository ကို clone လုပ်ပြီး local database ကို ပြင်ဆင်ပါ**

```bash
git clone https://github.com/FancyPhoenix/surplus_network.git
cd surplus_network
nvm install
npm ci
cp .env.example .env.local
# Docker Desktop ကို ဖွင့်ပြီး အဆင်သင့်ဖြစ်တဲ့အထိ စောင့်ပါ။
npm run db:setup
npm run dev
```

**အဆင့် ၂ — နောက်ဆုံး code ကို ရယူပါ**

```bash
git switch main
git pull --ff-only origin main
nvm use
npm ci
test -f .env.local || cp .env.example .env.local
# Docker Desktop ကို ဖွင့်ပြီး အဆင်သင့်ဖြစ်တဲ့အထိ စောင့်ပါ။
npm run db:setup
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

**Local database ပြောင်းလဲမှုများ**

```bash
npm run db:reset
npm run db:generate
npm run db:migrate:local
```

**Drizzle Studio**

```bash
npm run db:studio
```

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
git commit -m "<your-commit-message>"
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
