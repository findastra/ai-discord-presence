# Image bridge

A tiny script that lets Claude generate images on its own, without anyone clicking a button. Claude runs it, looks at the result and keeps refining. It uses OpenAI's image model (`gpt-image-2` by default).

## One-time setup (about 5 minutes, only once)

1. Sign in at https://platform.openai.com and add a payment method under **Billing**. The API is billed per image, separately from a ChatGPT subscription. Setting a monthly limit there is a good idea.
2. Create a key at https://platform.openai.com/api-keys. Treat it like a password: never paste it into a chat, a file in a repo, or a screenshot.
3. Open **PowerShell** yourself and run this, pasting your key in place of `sk-...`:

   ```powershell
   setx OPENAI_API_KEY "sk-..."
   ```

4. Fully quit and reopen the Claude app so it picks up the new setting.

That's it. To turn the bridge off later, run `setx OPENAI_API_KEY ""` or delete the key on the OpenAI site.

## Use

```sh
node imagine.mjs "a prompt" out.png
node imagine.mjs "same style as this" out.png --ref style.png
node imagine.mjs "wide banner" banner.png --size 1536x1024 --quality medium
```

The key is read from the environment only; the script never prints, logs or saves it. Generated images are yours to use under OpenAI's terms; check them before publishing anything commercially.
