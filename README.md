<p align="center">
  <img width="1024" alt="JNL Mumbai 2026 · Tips and Tricks" src="Images/banner.png">
</p>

<h1 align="center">Tips and Tricks</h1>

<p align="center"><b>JNL Mumbai 2026</b></p>

<p align="center">
  Practical wins for Apple admins: modern software updates with Declarative Device Management,
  painless beta programmes, and the Jamf Concepts tools that make it all easier.
</p>

<p align="center">
  <a href="#software-updates-using-ddm">Software Updates</a> ·
  <a href="#beta-testing">Beta Testing</a> ·
  <a href="#ddm-explorer">DDM Explorer</a> ·
  <a href="#jex--jamf-extender">JEX</a> ·
  <a href="#blueshift">Blueshift</a> ·
  <a href="#jamf-cli">jamf-cli</a> ·
  <a href="#appsettingsutility">AppSettingsUtility</a> ·
  <a href="#speakers">Speakers</a>
</p>

<p align="center"><img width="1024" alt="Tips & Tricks" src="Images/divider-tips.png"></p>

<table>
  <tr>
    <td width="110" align="center"><img width="88" alt="Software Updates" src="Images/icons/software-update.png"></td>
    <td valign="middle">
      <h3 id="software-updates-using-ddm">Software Updates using DDM</h3>
      Enforce OS updates with Declarative Device Management: set a target version and deadline, let the
      device handle notifications and deferrals, and get status reported back without polling.
    </td>
  </tr>
  <tr>
    <td width="110" align="center"><img width="88" alt="Beta Testing" src="Images/icons/beta-testing.png"></td>
    <td valign="middle">
      <h3 id="beta-testing">Beta Testing</h3>
      Enrol managed devices in AppleSeed for IT / developer betas with MDM beta tokens, and keep an eye on
      enrolment through the <code>StatusSoftwareUpdateBetaEnrollment</code> status item.
    </td>
  </tr>
</table>

#### 📚 Software Updates: documentation

- [Apple Platform Deployment: Install & enforce software updates for Apple devices](https://support.apple.com/en-gb/guide/deployment/depd30715cbb/web)
- [Apple Developer: Deploying software updates using declarative management](https://developer.apple.com/documentation/devicemanagement/deploying-software-updates-using-declarative-management)
- [Apple Developer: StatusSoftwareUpdateBetaEnrollment](https://developer.apple.com/documentation/devicemanagement/statussoftwareupdatebetaenrollment)
- [Apple MDM beta token automation (getBetaTokens)](https://github.com/microsoft/shell-intune-samples/tree/master/macOS/Tools/getBetaTokens)

<p align="center"><img width="1024" alt="Useful Tools & Resources" src="Images/divider-tools.png"></p>

<table>
  <tr>
    <td width="110" align="center"><img width="88" alt="DDM Explorer" src="Images/icons/ddm-explorer.png"></td>
    <td valign="middle">
      <h3 id="ddm-explorer"><a href="https://github.com/Jamf-Concepts/ddm-explorer">DDM Explorer</a></h3>
      Learn how Apple's Declarative Device Management works and explore its capabilities: declarations,
      status items and what each one does on a real device.
    </td>
  </tr>
  <tr>
    <td width="110" align="center"><img width="88" alt="Jamf Extender" src="Images/icons/jamf-extender.png"></td>
    <td valign="middle">
      <h3 id="jex--jamf-extender"><a href="https://github.com/Jamf-Concepts/Jamf-Extender">JEX · Jamf Extender</a></h3>
      Browser extension for Jamf Pro, Security Cloud and Protect: inline smart group previews, payload
      comparison, policy risk and GUI enhancements.
    </td>
  </tr>
  <tr>
    <td width="110" align="center"><img width="88" alt="Blueshift" src="Images/icons/blueshift.png"></td>
    <td valign="middle">
      <h3 id="blueshift"><a href="https://github.com/Jamf-Concepts/blueshift">Blueshift</a></h3>
      macOS app that shows which legacy configuration profiles can migrate to Jamf Blueprints, and helps
      you migrate them.
    </td>
  </tr>
  <tr>
    <td width="110" align="center"><img width="88" alt="jamf-cli" src="Images/icons/jamf-cli.png"></td>
    <td valign="middle">
      <h3 id="jamf-cli"><a href="https://github.com/Jamf-Concepts/jamf-cli">jamf-cli</a></h3>
      Command line tool for Jamf Pro, Protect, School and the Jamf Platform: fleet overviews, security
      reports and single-device lookups from Terminal.
    </td>
  </tr>
</table>

#### ⌨️ jamf-cli: commands from the session

```bash
# See the whole instance
jamf-cli pro overview

# Check fleet security
jamf-cli pro report security -o table

# Look at one Mac by serial number
jamf-cli pro device YOUR_SERIAL

# Create an HTML fleet report and open it
report_dir="$(mktemp -d)" && jamf-cli dashboard --out-file "$report_dir/Jamf-Fleet.html" && open "$report_dir/Jamf-Fleet.html"
```

**➡️ [Set up jamf-cli and build your own desktop widgets](jamf-cli/README.md)**: a step-by-step guide using
jamf-cli and Übersicht, with the widgets shown in the session.

<h4 id="appsettingsutility">🔎 AppSettingsUtility</h4>

**[AppSettingsUtility on GitHub](https://github.com/cantscript/AppSettingsUtility)**: Anthony Darlow's interactive
macOS shell script for finding the app and binary identifiers used when building Apple's
[`com.apple.configuration.app.settings`](https://developer.apple.com/documentation/devicemanagement/appsettings)
declaration. Look up Bundle IDs from the App Store, inspect locally installed Mac apps, and export the results to CSV.

#### 🧪 Jamf Concepts

_Built in the field. Shipped for the community._
[Jamf Concepts](https://concepts.jamf.com) is Jamf's innovation lab, where employees build tools, apps and
integrations for emerging customer needs.

---

<h2 id="speakers">🎤 Speakers</h2>

<p align="center">
  <img width="760" alt="The Tips and Tricks crew at JNL Mumbai 2026" src="Images/group-tile.webp">
</p>

<table>
  <tr>
    <td align="center" valign="top" width="200">
      <img width="140" alt="Justin Krisko" src="Images/speakers/justin-krisko.png"><br>
      <b>Justin Krisko</b><br>
      <sub>Jamf</sub><br>
      <sub><a href="https://www.linkedin.com/in/justinkrisko">LinkedIn</a></sub>
    </td>
    <td align="center" valign="top" width="200">
      <img width="140" alt="Anthony Darlow" src="Images/speakers/anthony-darlow.png"><br>
      <b>Anthony Darlow</b><br>
      <sub>Jamf</sub><br>
      <sub><a href="https://www.linkedin.com/in/anthony-darlow-a795b294">LinkedIn</a> · <a href="https://www.cantscript.com">Blog</a></sub>
    </td>
    <td align="center" valign="top" width="200">
      <img width="140" alt="Kumar Gaurav" src="Images/speakers/kumar-gaurav.png"><br>
      <b>Kumar Gaurav</b><br>
      <sub>Sales Engineer, Jamf</sub><br>
      <sub><a href="https://www.linkedin.com/in/kgauravc">LinkedIn</a></sub>
    </td>
    <td align="center" valign="top" width="200">
      <img width="140" alt="Kavan Joshi" src="Images/speakers/kavan-joshi.png"><br>
      <b>Kavan Joshi</b><br>
      <sub>Sales Engineer, Jamf</sub><br>
      <sub><a href="https://www.linkedin.com/in/joshikavan92">LinkedIn</a></sub>
    </td>
  </tr>
</table>

---

<p align="center">
  <img width="260" alt="Jamf Nation Live" src="Images/theme/jnl-wordmark-purple.png"><br>
  <sub>Icons for DDM Explorer, Jamf Extender and Blueshift © Jamf Concepts. Session material for JNL Mumbai 2026.</sub>
</p>
