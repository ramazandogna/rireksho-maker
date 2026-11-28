<template>
  <LegalPage title="Privacy Policy" description="How Rirekisho Maker handles your data: it stays in your browser or your own Google Drive.">
    <p>Rirekisho Maker ("the app") is a free tool for creating Japanese job-application documents. It is a static website with no backend server and no user accounts of its own.</p>

    <h2>Data you enter</h2>
    <ul>
      <li>Everything you type (name, address, history, photo, etc.) is processed only inside your browser.</li>
      <li>It is saved automatically in your browser's localStorage so you can continue later. You can delete it at any time with "My data → Clear all data".</li>
      <li>PDF files are generated in your browser. Your data is never sent to us or to any server we operate.</li>
      <li>You may download your data as a JSON file and load it again. That file stays on your device.</li>
    </ul>

    <h2>Google Drive (optional)</h2>
    <p>If you choose "Sign in with Google", the app uses Google Identity Services to request access to the <code>https://www.googleapis.com/auth/drive.appdata</code> scope only.</p>
    <ul>
      <li>This scope allows the app to read and write a single file (<code>rirekisho-maker.json</code>) in a hidden app-specific folder of <strong>your own</strong> Google Drive. The app cannot see any other files in your Drive.</li>
      <li>The file is used only to save and load your document data at your request.</li>
      <li>The access token is kept in your browser's memory only and is discarded when you sign out or close the page. The app does not receive your password or store your Google account information.</li>
      <li>Your Google user data is never transferred to us, sold, shared with third parties, used for advertising, or used to train AI models.</li>
      <li>You can remove access at any time with "Sign out" or at <a class="text-primary underline" href="https://myaccount.google.com/permissions" rel="noopener" target="_blank">myaccount.google.com/permissions</a>. Deleting the app's data from Drive is possible under Google Drive → Settings → Manage apps.</li>
    </ul>
    <p>The app's use of information received from Google APIs adheres to the <a class="text-primary underline" href="https://developers.google.com/terms/api-services-user-data-policy" rel="noopener" target="_blank">Google API Services User Data Policy</a>, including the Limited Use requirements.</p>

    <h2>Cookies and tracking</h2>
    <p>The app sets one cookie to remember your interface language. It uses no analytics, advertising or tracking cookies.</p>

    <h2>Hosting</h2>
    <p>The website is hosted on Vercel, which may keep standard server access logs (such as IP address and requested page) for security and operation. These logs do not contain the data you enter in the app.</p>

    <h2>Children</h2>
    <p>The app is intended for job seekers and is not directed at children under 13.</p>

    <h2>Changes</h2>
    <p>If this policy changes, the updated version will be published on this page with a new date.</p>

    <h2>Contact</h2>
    <p>Ramazan Dogan — doganrmzn40[ @ ]gmail[ . ]com</p>
  </LegalPage>
</template>
