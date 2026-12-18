# Nalam | Rural telemedicine kiosk

[Try the live portfolio demo](https://nalam-kiosk.vercel.app/)

A bilingual, software-only portfolio prototype by Madhankumar S. The sample setting is Cuddalore, Tamil Nadu. A visitor can try the patient, doctor and ASHA roles in a single browser tab.

**Fictional examples only.** This simulation offers no medical advice, diagnosis, prescriptions, emergency dispatch, real appointments or connection to eSanjeevani. It cannot identify a medical emergency. For a real emergency in India, call 112 from a phone. There is no need to make a real call during the demonstration.

## Open the app

Extract the whole ZIP. Open **dist/index.html** in a browser for a quick text and touch demo. The app uses plain HTML, CSS and JavaScript. No package installation, database, API key or paid AI service is required. Opening a local file can restrict storage, the microphone and camera.

For local development with Python 3, open a terminal in the extracted folder and run

    python -m http.server 8000 --bind 127.0.0.1 --directory dist

On Windows you can also run this with `py` instead of `python`. Open [the local app](http://127.0.0.1:8000). Press Ctrl+C in the terminal to stop the server.

## Present a two-minute demo

1. Switch between **தமிழ்** and **English**. Select **Start consultation** and **No, try demo** for this fictional example.
2. Select Meena or use **Simulate fingerprint scan**. The scan chooses a demo profile without accessing hardware. Tick both boxes to include the optional ASHA path.
3. Choose **Use example** or enter “எனக்கு காய்ச்சல் மற்றும் தலைவலி.” Try **Speak** on a supported browser with a fictional example only. Tap each suggested symptom to confirm it.
4. Choose **2–3 days**, include the simulated readings, check the summary, tick the confirmation box and select **Join demo queue**.
5. In the same tab, choose **Open doctor queue** and **Review visit**. Optionally test the local camera. Choose **Check access to a pharmacy** and finish the consultation. No prescription or message is generated.
6. Choose **Open ASHA tasks**, then **Mark complete**. Return to **Patient kiosk**, open **My visits**, choose **View visit** and print the summary or save it as PDF using the browser.
7. Repeat with Ravi and leave the optional sharing box unchecked. Verify that no additional ASHA task appears. Use **About & privacy** and **Clear demo data** to reset.

## Publish on Vercel

Use a personal [Vercel Hobby account](https://vercel.com/docs/plans/hobby) within its free limits. The ZIP includes vercel.json. Vercel runs the Node.js tests before serving the static dist directory. Do not enter billing details or enable paid resources for this demo.

With Node.js LTS and npm available, open a terminal in the extracted folder containing vercel.json. On Windows, use Command Prompt if PowerShell blocks npm scripts. Run these commands one at a time.

    npx vercel@latest login
    npx vercel@latest deploy
    npx vercel@latest deploy --prod

Follow the browser sign-in. Choose your personal Hobby scope, create a new project named nalam-kiosk and use the current directory. If prompted for a framework, choose Other. Verify the preview first. The final command publishes a production URL you can include in your portfolio. Open it in a fresh tab and repeat the demo. Do not share a preview link that requires your account.

Alternatively, commit the extracted folder to a new Git repository and import it at [Vercel New Project](https://vercel.com/new). Select Other, use the build command from vercel.json and select dist as the output directory. You only need one deployment method.

## How the AI works

The browser classifies short spans of text using nearest neighbours, character trigrams, whole words and cosine similarity against small, hand-written Tamil, English and transliterated examples. It suggests up to eight symptom categories. Its threshold is a demo heuristic. It can misread wording and negation. Only tapped labels appear as confirmed symptoms. The original text is preserved separately. The summary uses a template. No large language model, clinical triage, inference about disease or autonomous routing is involved.

### Symptom confirmation in version 1.1

Try “No fever but I have a cough”, “காய்ச்சல் இல்லை, இருமல் இருக்கு” and “Kaichal irukku, irumal illa”. The first two should suggest Cough and the last one should suggest Fever. Each suggestion still requires a tap. The interface shows which words it interpreted as absent, and asks for clarification when a label appears both present and absent. If an edit conflicts with a selection, remove it or explicitly confirm it before continuing.

The rules cover common English phrases, Tamil and transliterated Tamil. They can misread complex lists, changes over time, spelling variants and statements about other people. The original text remains available to review in the demo. Use fictional data only.

## Limits and safeguards

- Roles share one sessionStorage record in the same tab. These are views for a demonstration. There is no login, role authorization, cross-device sync, durable patient record, live call or real ASHA notification.
- The local camera test has no remote participant. Browser speech recognition and speech synthesis depend on language packs, browser support, permissions and network access. They may use third-party online processing. Use dummy speech only. The app does not save recordings.
- A service worker on HTTPS attempts to cache static files on the first online load. Text and tap input can work after the cache is ready. A fresh offline device cannot load the app. Refreshing in the same tab normally preserves a draft. Choose Resume visit to continue. Bump the cache name in sw.js when updating deployed assets.
- The profile selection and measurements are sample data. Only the demo name, visit reference, time, task and completion status appear in the ASHA view after opt-in. Never enter real health information. Do not use this demo in a clinic.
- The home screen location is illustrative and uses no geolocation permission.

## Verify and modify

Run `node --test tests.cjs` with Node.js 20 or newer. The suite covers the original examples and simulated offline fallback, 50 labelled sentences, additional language cases and event-handler tests for confirmation and ASHA sharing. Vercel runs it before deployment. See the [evaluation](tests/RESULTS.md) for the scope and limitations. Check voice and camera separately on the target device. Denying either permission should still allow a typed visit.

| File | Purpose |
| --- | --- |
| dist/index.html and style.css | Layout and typography |
| dist/app.js | Screen flow, translations, voice, camera, session state |
| dist/model.js | Labeled examples and similarity classifier |
| dist/sw.js | Static asset cache |
| dist/nalam.png and mark.svg | Generated mascot artwork and kiosk logo |
| dist/*License.txt | Font licenses for DM Sans and Noto Sans Tamil |

## References

- [Vercel CLI deployment](https://vercel.com/docs/projects/deploy-from-cli)
- [Browser speech recognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)
- [National emergency response service](https://www.mha.gov.in/scheme/dial-112-emergency-response-support-system-erss)
- [India’s telemedicine practice guidelines](https://www.mohfw.gov.in/pdf/Telemedicine.pdf)
- [Government description of eSanjeevani](https://www.pib.gov.in/PressReleasePage.aspx?PRID=1977583)

