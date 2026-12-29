# Elnova web receptionist

Visitors ask what Elnova can do for a hotel, clinic or property agency. The receptionist explains the selected workflow and helps a visitor prepare a free introductory call request or try an isolated practice booking. Facts come from the project offer, FAQ, trust pages and https://elnovaai.com/about. Nothing here gives the assistant authority over a business system.

A caller can ask “Our guests often arrive after midnight. How would that work?”, change to “Actually, we are a clinic”, then ask for a person. A human handover opens the planner. No transfer or callback is promised. If two people choose the same test slot, one gets a local receipt and the other must choose again. A correction invalidates the earlier review.

The browser sends text to a loopback service using MiniLM for semantic retrieval. A deliberate mic press records up to 15 seconds and sends mono PCM to local Whisper for an editable transcript. No audio files or chat text are retained. Speech playback requires a local device voice. Only fictional input belongs here. Sensitive topics, emergencies and disputes go to a human or appropriate emergency service. No account access, cancellation, medical advice or card handling.

The practice calendar stores only a random reference, fictional time and industry in practice.sqlite3. Separate consultations use appointments.sqlite3. The owner opens 30-minute IST blocks on port 8792. After explicit review the visitor can reserve an available time and download a calendar file. The local record includes name and email. A chat message cannot make a reservation. No automatic notifications, meeting links or external calendar sync are configured. Use synthetic contacts for testing.

Keep both servers on loopback. The local owner interface has no account login. Before any public launch, add authenticated owner access, production hosting, retention and consent controls, notification and cancellation workflows, human coverage and calendar reconciliation. Test speech with real devices and background noise. Stop both processes to disconnect the preview.
