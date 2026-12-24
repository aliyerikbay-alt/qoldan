import qrcode from "qrcode-generator";
import { app, auth, db, isFirebaseConfigured } from "./firebase.js";

window.qrcode = qrcode;
window.qoldanFirebase = { app, auth, db, isFirebaseConfigured };

const application = document.createElement("script");
application.src = "/qoldan/app.js";
document.body.append(application);
