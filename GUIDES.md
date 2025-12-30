# Notebook Pro - User Guides

Comprehensive step-by-step guides for installation, setup, and advanced features.

---

## 📦 Installation & Setup Guide

### Step 1: Install Node.js

Notebook Pro requires Node.js v18-v20 for development.

**macOS:**
```bash
# Using Homebrew
brew install node@20

# Verify installation
node --version  # Should show v20.x.x
npm --version   # Should show 10.x.x or higher
```

**Windows:**
1. Download the installer from [nodejs.org](https://nodejs.org)
2. Choose "LTS" version (Long Term Support)
3. Run the installer with default options
4. Open Command Prompt and verify:
   ```cmd
   node --version
   npm --version
   ```

**Linux (Ubuntu/Debian):**
```bash
# Add NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -

# Install Node.js
sudo apt-get install -y nodejs

# Verify
node --version
npm --version
```

### Step 2: Install the Application

```bash
# 1. Navigate to the project directory
cd /path/to/Notes_App

# 2. Install all dependencies
npm install

# This may take 2-5 minutes as it downloads and compiles native modules
```

**Common Installation Issues:**

**Issue: `better-sqlite3` build fails**
```bash
# Solution: Install build tools
# macOS:
xcode-select --install

# Windows: Install Visual Studio Build Tools
# Download from: https://visualstudio.microsoft.com/downloads/

# Linux:
sudo apt-get install build-essential python3
```

**Issue: Permission errors on macOS/Linux**
```bash
# Solution: Fix npm permissions
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) /usr/local/lib/node_modules
```

### Step 3: Run the Application

```bash
# Development mode (with hot reload)
npm run dev

# The app window will launch automatically
# Changes to code will trigger auto-reload
```

**First Launch:**
- The app creates a local database at `~/Library/Application Support/notebook-pro/`
- A default "Notes" folder is created automatically
- No account or login required - it's completely local!

### Step 4: Optional - Build for Production

To create a distributable app:

```bash
# Build the app
npm run build:electron

# Find the packaged app in release/ directory
# macOS: .dmg file
# Windows: .exe installer
# Linux: .AppImage or .deb
```

---

## 🤖 AI Features Setup Guide

### Installing Ollama (AI Text Enhancement)

Ollama provides local AI models for enhancing your notes with intelligent summaries.

#### macOS Installation

```bash
# Method 1: One-line installer (recommended)
curl -fsSL https://ollama.com/install.sh | sh

# Method 2: Download from website
# Visit ollama.com and download the macOS app
# Drag to Applications folder
```

#### Windows Installation

1. Visit [ollama.com](https://ollama.com)
2. Download "Download for Windows"
3. Run the installer (OllamaSetup.exe)
4. Ollama starts automatically and runs in the system tray

#### Linux Installation

```bash
# Ubuntu/Debian
curl -fsSL https://ollama.com/install.sh | sh

# Fedora/RHEL
curl -fsSL https://ollama.com/install.sh | sh

# Arch Linux
yay -S ollama
```

#### Downloading AI Models

After installing Ollama, download at least one model:

```bash
# Recommended: Small, fast model (1.8GB)
ollama pull llama3.2:3b

# Alternative: Medium quality (5GB)
ollama pull llama3.2:8b

# Alternative: Higher quality, slower (9GB)
ollama pull gemma2:9b

# For specialized use cases:
ollama pull mistral:7b      # Good for technical content
ollama pull llama3.1:8b     # Balanced performance
```

#### Verifying Ollama Installation

```bash
# Check if Ollama is installed
ollama --version

# List downloaded models
ollama list
# Should show the models you downloaded

# Test a model (optional)
ollama run llama3.2:3b "Summarize this: Machine learning is a subset of AI."
# Should generate a response
```

#### Selecting Models in Notebook Pro

1. Open Notebook Pro
2. Click the **Settings icon** (⚙️) in the sidebar
3. Under "AI Model", select your preferred Ollama model
4. The app will remember your choice

**Model Recommendations:**
- **llama3.2:3b**: Best for most users - fast, good quality
- **llama3.2:8b**: Better quality, slightly slower
- **gemma2:9b**: Best quality, requires more RAM (8GB+)

---

### Installing Whisper (Audio Transcription)

Whisper provides speech-to-text transcription for your audio recordings.

#### macOS Installation

```bash
# Install whisper-cpp via Homebrew
brew install whisper-cpp

# Verify installation
whisper-cli --help
which whisper-cli  # Should show: /opt/homebrew/bin/whisper-cli
```

#### Windows Installation

**Option 1: Download Pre-built Binary**
1. Visit [whisper.cpp releases](https://github.com/ggerganov/whisper.cpp/releases)
2. Download `whisper-windows-x64.zip`
3. Extract to `C:\Program Files\whisper-cpp\`
4. Add to PATH:
   - Open "Edit system environment variables"
   - Click "Environment Variables"
   - Under "System variables", find "Path"
   - Click "Edit" → "New"
   - Add: `C:\Program Files\whisper-cpp\`
   - Click OK to save

**Option 2: Build from Source**
```cmd
# Requires Visual Studio with C++ tools
git clone https://github.com/ggerganov/whisper.cpp
cd whisper.cpp
mkdir build
cd build
cmake ..
cmake --build . --config Release
```

#### Linux Installation

**Ubuntu/Debian:**
```bash
# Install dependencies
sudo apt-get update
sudo apt-get install build-essential cmake

# Clone and build
git clone https://github.com/ggerganov/whisper.cpp
cd whisper.cpp
make

# Install to system path
sudo cp main /usr/local/bin/whisper-cli
sudo chmod +x /usr/local/bin/whisper-cli
```

**Arch Linux:**
```bash
# Install from AUR
yay -S whisper-cpp

# Or build from source
git clone https://github.com/ggerganov/whisper.cpp
cd whisper.cpp
make
sudo cp main /usr/local/bin/whisper-cli
```

#### Downloading Better Whisper Models

The default model (base) works but has limited accuracy. Download better models:

```bash
# Create directory for models
mkdir -p ~/whisper-models
cd ~/whisper-models

# Download Small model (recommended - 500MB)
curl -L -o ggml-small.en.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.en.bin

# Download Medium model (best accuracy - 1.5GB)
curl -L -o ggml-medium.en.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-medium.en.bin

# Download Large model (highest accuracy - 3GB, requires powerful CPU)
curl -L -o ggml-large-v3.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3.bin
```

**Model Comparison:**

| Model | Size | Speed | Accuracy | Best For |
|-------|------|-------|----------|----------|
| Base (default) | 141MB | Fast (1x) | ⭐⭐ 70-85% | Quick notes, clear audio |
| Small | 500MB | Medium (2-3x) | ⭐⭐⭐⭐ 90-95% | **Most users** |
| Medium | 1.5GB | Slow (5-8x) | ⭐⭐⭐⭐⭐ 95-98% | Important meetings, technical content |
| Large | 3GB | Very Slow (10-15x) | ⭐⭐⭐⭐⭐ 98-99% | Professional transcription |

#### Selecting Whisper Models in Notebook Pro

1. **Restart Notebook Pro** after downloading models
2. Click the **dropdown arrow** next to the Record button
3. Select your preferred model:
   - Base: Already available
   - Small: Appears if you downloaded it
   - Medium: Appears if you downloaded it
4. The app remembers your choice

**Tip:** Start with **Small** - it provides excellent accuracy for most use cases without being too slow.

---

## 🎧 Audio Capture Setup Guide

### Microphone-Only Recording (Works Immediately)

**No setup required!** Microphone recording works out of the box on all platforms:

1. Grant microphone permission when prompted
2. Click Record in Notebook Pro
3. Speak into your microphone
4. Click Stop Recording

This is perfect for:
- Voice notes
- Personal memos
- Dictation
- One-sided recordings

### System Audio Capture (For Virtual Meetings)

To capture **both your voice AND other meeting participants** (Zoom, Teams, Google Meet, etc.), you need to set up virtual audio routing.

#### macOS System Audio Setup

**Step 1: Install BlackHole**

BlackHole is a free, open-source virtual audio device that routes audio internally.

```bash
# Install via Homebrew
brew install blackhole-2ch

# Restart Core Audio daemon
sudo killall coreaudiod

# Wait 5 seconds for Core Audio to restart
```

**Step 2: Create Multi-Output Device**

1. Open **Audio MIDI Setup**
   - Go to Applications → Utilities → Audio MIDI Setup
   - Or press Cmd+Space and type "Audio MIDI Setup"

2. Create Multi-Output Device
   - Click the **+** button in the bottom-left
   - Select **"Create Multi-Output Device"**

3. Configure the Multi-Output Device
   - ✅ Check **"BlackHole 2ch"**
   - ✅ Check your **headphones** or **speakers** (Built-in Output, AirPods, etc.)
   - ⚠️ Make sure BOTH are checked!

4. Set as Default Output
   - Right-click the **Multi-Output Device**
   - Select **"Use This Device For Sound Output"**
   - OR: Open System Settings → Sound → Output → Select Multi-Output Device

**Step 3: Test the Setup**

1. Play music or a video
2. You should hear audio through your speakers/headphones
3. Start a test recording in Notebook Pro
4. The recording should capture the audio

**Step 4: Use in Meetings**

1. Join a Zoom/Teams/Google Meet call
2. Audio plays through your Multi-Output Device (you can hear it)
3. BlackHole 2ch routes audio to Notebook Pro for recording
4. Click Record in Notebook Pro to capture the meeting

**Troubleshooting macOS Audio:**

**Issue: Can't hear audio after setup**
- Open System Settings → Sound → Output
- Verify "Multi-Output Device" is selected
- Open Audio MIDI Setup → Multi-Output Device
- Verify both BlackHole 2ch AND your speakers are checked

**Issue: Recording captures silence**
- Restart Notebook Pro
- Verify Multi-Output Device is system output
- Play music and check if you hear it
- If you hear music but recording is silent, re-create the Multi-Output Device

**Issue: Audio is distorted or choppy**
- Open Audio MIDI Setup → Multi-Output Device
- Set Sample Rate to **44100 Hz** (right sidebar)
- Close other CPU-intensive apps

#### Windows System Audio Setup

**Step 1: Install VB-Audio Virtual Cable**

1. Visit [vb-audio.com/Cable](https://vb-audio.com/Cable/)
2. Download "VBCABLE_Driver_Pack43.zip"
3. Extract and run "VBCABLE_Setup_x64.exe" (or x86 for 32-bit)
4. Click "Install Driver"
5. Restart your computer

**Step 2: Configure Audio Routing**

1. Open **Sound Settings**
   - Right-click the speaker icon in the taskbar
   - Select "Open Sound settings"

2. Set Virtual Cable as Playback Device
   - Under "Output", select **"CABLE Input"**
   - Click "Device properties"
   - Test by playing audio (you won't hear it yet)

3. Enable "Listen to this device" (to hear audio)
   - Right-click speaker icon → "Open Sound settings"
   - Click "Sound Control Panel" (on the right)
   - Go to **Recording** tab
   - Right-click "CABLE Output" → Properties
   - Go to **Listen** tab
   - ✅ Check "Listen to this device"
   - Select your physical speakers/headphones in the dropdown
   - Click OK

**Step 3: Test the Setup**

1. Play music - you should hear it through your speakers
2. Start a test recording in Notebook Pro
3. The recording should capture the audio

**Troubleshooting Windows Audio:**

**Issue: No audio after setup**
- Verify "CABLE Input" is set as default playback device
- Check "Listen to this device" is enabled for "CABLE Output"
- Ensure volume is not muted

**Issue: Echo during calls**
- Use headphones instead of speakers
- Or disable "Listen to this device" during calls (you won't hear yourself)

#### Linux System Audio Setup

Linux audio routing depends on your audio server (PulseAudio or PipeWire).

**PulseAudio Setup:**

```bash
# Create a null sink (virtual audio device)
pactl load-module module-null-sink sink_name=virtual_output sink_properties=device.description="Virtual_Output"

# Create a loopback to route to your speakers
pactl load-module module-loopback source=virtual_output.monitor sink=alsa_output.pci-0000_00_1f.3.analog-stereo

# Set virtual output as default
pactl set-default-sink virtual_output

# Test: Play audio - you should hear it through speakers
```

**PipeWire Setup:**

```bash
# PipeWire uses similar concepts but with pw-cli
# Create a virtual sink
pw-cli create-node adapter { factory.name=support.null-audio-sink node.name=virtual_output media.class=Audio/Sink }

# Route to speakers using Helvum (GUI) or pw-link (CLI)
# Install Helvum for easy visual routing:
sudo apt install helvum  # Ubuntu/Debian
# Launch and connect nodes visually
```

**Make Permanent (PulseAudio):**

Add to `~/.config/pulse/default.pa`:
```bash
load-module module-null-sink sink_name=virtual_output
load-module module-loopback source=virtual_output.monitor
set-default-sink virtual_output
```

**Troubleshooting Linux Audio:**

**Issue: Commands not persistent after reboot**
- Add commands to `~/.config/pulse/default.pa` (PulseAudio)
- Or create a startup script

**Issue: Can't find the right sink**
```bash
# List all sinks
pactl list sinks short

# List all sources
pactl list sources short

# Use these to identify your hardware devices
```

---

## 📝 Improving Transcription Accuracy

### Quick Wins for Better Transcription

#### 1. Use a Better Whisper Model

The single biggest improvement: upgrade from Base to Small or Medium model.

**Impact:** 3-10x reduction in errors

**Before (Base model):**
> "Jon Smith discussed the communities deployment strategy for the new infrastructure."

**After (Small model):**
> "John Smith discussed the Kubernetes deployment strategy for the new infrastructure."

**How to upgrade:**
```bash
cd ~/whisper-models
curl -L -o ggml-small.en.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.en.bin
# Restart Notebook Pro
# Select "Small" from the dropdown next to Record button
```

#### 2. Optimize Audio Quality

**For Live Meetings:**
- Position microphone 6-12 inches from your mouth
- Use headphones to prevent echo
- Close windows (reduce background noise)
- Turn off fans/AC during recording
- Ask participants to speak clearly and one at a time

**For Recorded Meetings:**
- Play at normal speed (don't speed up playback)
- Maximize volume without distortion
- Use wired headphones (Bluetooth adds compression)
- Close other apps to reduce system noise

#### 3. Use Meeting App's Built-in Recording

**Best approach for important meetings:**

Most meeting apps (Zoom, Teams, Google Meet) have built-in recording that produces high-quality audio files. Record with the meeting app, then:

1. Save the recording to your computer
2. Play it through your speakers
3. Record in Notebook Pro while it plays
4. Let Whisper transcribe the clean audio

**Why this is better:**
- Meeting apps record both sides in high quality
- No audio routing setup required
- Better audio quality = better transcription
- Some apps include speaker labels

### Common Transcription Issues & Solutions

#### Issue: Names and Proper Nouns Wrong

**Example:** "Katherine" becomes "Catherine", "PostgreSQL" becomes "post gress kewl"

**Solutions:**
1. **Upgrade to Medium model** - Much better with names and technical terms
2. **Let AI Enhancement run** - Ollama often corrects names based on context
3. **Speak names clearly** - Emphasize proper nouns during recording
4. **Manual correction** - Edit the note after transcription (usually close)

#### Issue: Technical Jargon Wrong

**Example:** "Kubernetes" → "communities", "API endpoint" → "A P I end point"

**Solutions:**
1. **Use Medium model** - Better with technical vocabulary
2. **Speak technical terms slowly** - "Koo-ber-neh-tees" not "kuberneets"
3. **Let AI Enhancement run** - Context helps correct technical terms
4. **Edit after transcription** - Build your own dictionary of terms

#### Issue: Multiple Speakers Confused

**Example:** Different speakers' words get mixed together, no speaker labels

**Why:** Whisper.cpp doesn't support speaker diarization (identifying different speakers)

**Solutions:**
1. **Use meeting app recording** - Most include speaker labels
2. **Manual annotation** - Add [Speaker 1], [Speaker 2] tags while editing
3. **Consider specialized tools:**
   - Otter.ai (paid, cloud-based, excellent speaker separation)
   - Fireflies.ai (paid, cloud-based, speaker diarization)
   - AssemblyAI (paid API, speaker diarization)

#### Issue: Silence or Blank Transcription

**Symptom:** Recording completes but transcription is empty, shows "[Silence]", or no text

**Solutions:**

**Check 1: Verify Audio Capture**
```bash
# macOS: Check microphone permission
# System Settings → Privacy & Security → Microphone
# Ensure Notebook Pro is allowed

# Check if Multi-Output Device is set as output
# System Settings → Sound → Output → Multi-Output Device
```

**Check 2: Test Recording Quality**
- Record a 10-second test
- Speak directly into microphone
- If transcription is still empty, audio is not being captured

**Check 3: Audio Format Issues**
- Whisper requires WAV format
- Notebook Pro automatically converts, but check console logs for errors
- Open DevTools (View → Developer → Toggle Developer Tools)
- Look for conversion errors

**Check 4: Restart Everything**
```bash
# 1. Restart Notebook Pro
# 2. Check audio settings again
# 3. Test with a short recording
```

#### Issue: Transcription Taking Forever

**Expected Times:**
- Base model: ~1x recording length (10 min recording = 10 min transcription)
- Small model: ~2-3x recording length (10 min recording = 20-30 min transcription)
- Medium model: ~5-8x recording length (10 min recording = 50-80 min transcription)

**If it's much slower:**
- Close CPU-intensive apps (browsers with many tabs, video editors, etc.)
- Check CPU usage (Activity Monitor on macOS, Task Manager on Windows)
- Use a smaller model (Base or Small)
- For very long recordings (>60 min), consider splitting into chunks

### Testing Your Transcription Setup

**Test 1: Clear Audio (Baseline)**
1. Record yourself reading a clear passage
2. Use Small model
3. Expected: <5% errors (1-2 words per sentence)

**Test 2: Meeting Audio (Real-world)**
1. Record a short meeting segment
2. Use Small model
3. Expected: 5-10% errors (2-3 words per sentence)

**Test 3: Noisy Audio (Worst-case)**
1. Record with background noise
2. Use Medium model
3. Expected: 10-20% errors even with best model

**Interpreting Results:**
- If baseline test has >10% errors: Check audio capture
- If meeting test has >20% errors: Upgrade to Medium model or improve audio quality
- If transcription is empty: Check audio routing and permissions

---

## 💡 Pro Tips & Best Practices

### Recording Best Practices

1. **Always test first**: Do a 30-second test before important meetings
2. **Monitor levels**: Speak at normal volume - avoid whispering or shouting
3. **Minimize background apps**: Close unnecessary programs during recording
4. **Use Ethernet**: Wired internet is more stable than WiFi for virtual meetings
5. **Check battery**: Ensure laptop is plugged in (recording is CPU-intensive)

### Transcription Best Practices

1. **Start with Small model**: Good balance for 90% of use cases
2. **Upgrade to Medium for important content**: Worth the wait for critical meetings
3. **Let AI Enhancement run**: Often fixes transcription errors automatically
4. **Review and edit**: Always review - especially names, numbers, and technical terms
5. **Keep recordings short**: Split long meetings into 30-60 minute chunks

### File Management Best Practices

#### Attaching Files to Notes

**Supported File Types:**
- Documents: PDF, DOCX, TXT, MD
- Images: PNG, JPG, GIF, SVG
- Spreadsheets: XLSX, CSV
- Presentations: PPTX, KEY
- Archives: ZIP, TAR, GZ
- Any other file type!

**Tips:**
- Attach meeting materials (agendas, slides) to meeting notes
- Attach reference documents for easy access
- Attach screenshots for visual context
- Files are stored locally - they never leave your computer

**Storage:**
- Files are copied to: `~/Library/Application Support/notebook-pro/attachments/`
- Original files remain untouched
- Deleting an attachment removes only the copy, not the original

#### Data Backup Strategy

**What to backup:**
```bash
# macOS
# Database (contains all notes)
cp ~/Library/Application\ Support/notebook-pro/localnote.db ~/Desktop/backup/

# Attachments (contains all attached files)
cp -r ~/Library/Application\ Support/notebook-pro/attachments ~/Desktop/backup/
```

**When to backup:**
- Before major updates to Notebook Pro
- Weekly or monthly (depending on usage)
- Before deleting many notes
- After important meetings

**Backup automation (macOS):**
```bash
# Create a backup script
cat > ~/backup-notebook-pro.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y-%m-%d)
BACKUP_DIR=~/Desktop/notebook-backups/$DATE
mkdir -p $BACKUP_DIR
cp ~/Library/Application\ Support/notebook-pro/localnote.db $BACKUP_DIR/
cp -r ~/Library/Application\ Support/notebook-pro/attachments $BACKUP_DIR/
echo "Backup completed: $BACKUP_DIR"
EOF

chmod +x ~/backup-notebook-pro.sh

# Run weekly with cron or manually
./backup-notebook-pro.sh
```

### Keyboard Shortcuts

| Action | macOS | Windows/Linux |
|--------|-------|---------------|
| Bold | Cmd+B | Ctrl+B |
| Italic | Cmd+I | Ctrl+I |
| Underline | Cmd+U | Ctrl+U |
| Search | Cmd+F | Ctrl+F |
| New Note | Cmd+N | Ctrl+N |
| Save | Auto (1s) | Auto (1s) |
| Developer Tools | Cmd+Option+I | Ctrl+Shift+I |

### Context Menu Power Features

Right-click any note for quick actions:

**Pin at Top:**
- Keeps important notes at the top of the list
- Useful for active projects, daily standup notes, or reference materials

**Flag Note:**
- Marks notes for follow-up
- Shows a red flag icon
- Use for tasks, pending decisions, or items needing action

**Duplicate Note:**
- Creates an instant copy
- Useful for templates (meeting notes, project structure, etc.)
- Copies all content but not attachments

**Move to Folder:**
- Quickly reorganize notes
- Drag-and-drop alternative
- Shows all available folders

### Version History Power User Guide

**When to use version history:**
- Restore accidentally deleted content
- Compare different revisions
- Recover from incorrect AI enhancements
- Review how a document evolved over time

**How it works:**
- New version created on each save (after 1-second debounce)
- Versions include full content + timestamp
- Unlimited versions (constrained only by disk space)
- Versions are preserved even if note is deleted

**Best practices:**
- Review version history before restoring
- Use descriptive titles for important versions
- Consider manual backups for critical historical data

---

## 🆘 Getting Help

### Self-Help Checklist

Before seeking help, try these steps:

1. **Check the README**
   - Installation instructions
   - Common troubleshooting
   - System requirements

2. **Check these GUIDES**
   - Detailed setup for audio and AI
   - Step-by-step instructions
   - Platform-specific guidance

3. **Check Console Logs**
   - View → Developer → Toggle Developer Tools
   - Console tab shows errors and warnings
   - Useful for debugging audio, AI, and database issues

4. **Test with Minimal Setup**
   - Try microphone-only recording (no virtual audio)
   - Test with Base Whisper model (faster, easier to debug)
   - Create a new note without AI features

5. **Restart Everything**
   - Quit Notebook Pro completely
   - Restart audio daemons (macOS: `sudo killall coreaudiod`)
   - Re-check audio settings
   - Launch Notebook Pro again

### Common Error Messages

**"electron is not defined"**
- Old issue from development
- If you see this, rebuild the app: `npm run build && npm run dev`

**"Database is locked"**
- Another instance of Notebook Pro is running
- Close all instances and restart

**"SQLITE_CANTOPEN"**
- Database file permissions issue
- Fix: `chmod 644 ~/Library/Application\ Support/notebook-pro/localnote.db`

**"better-sqlite3 build failed"**
- Missing build tools
- macOS: `xcode-select --install`
- Windows: Install Visual Studio Build Tools
- Linux: `sudo apt install build-essential`

### Platform-Specific Help

**macOS:**
- Check Console.app for system-level errors
- Grant microphone permission: System Settings → Privacy & Security → Microphone
- Reset audio: `sudo killall coreaudiod && sleep 5`

**Windows:**
- Check Event Viewer for application errors
- Grant microphone permission: Settings → Privacy → Microphone
- Reset audio: Restart Windows Audio service

**Linux:**
- Check system logs: `journalctl -xe`
- Check PulseAudio: `pulseaudio --check`
- Restart PulseAudio: `pulseaudio -k && pulseaudio --start`

---

## 📚 Additional Resources

### Official Documentation
- **Electron**: [electronjs.org/docs](https://www.electronjs.org/docs)
- **TipTap**: [tiptap.dev/docs](https://tiptap.dev/)
- **Ollama**: [ollama.com/library](https://ollama.com/library)
- **Whisper.cpp**: [github.com/ggerganov/whisper.cpp](https://github.com/ggerganov/whisper.cpp)

### Audio Setup Resources
- **BlackHole (macOS)**: [existential.audio/blackhole](https://existential.audio/blackhole/)
- **VB-Audio Cable (Windows)**: [vb-audio.com/Cable](https://vb-audio.com/Cable/)
- **PulseAudio Guide (Linux)**: [wiki.archlinux.org/title/PulseAudio](https://wiki.archlinux.org/title/PulseAudio)

### AI Model Resources
- **Ollama Library**: [ollama.com/library](https://ollama.com/library) - Browse available models
- **Whisper Models**: [huggingface.co/ggerganov/whisper.cpp](https://huggingface.co/ggerganov/whisper.cpp) - Download models
- **Model Comparisons**: Compare models at [artificialanalysis.ai](https://artificialanalysis.ai/)

---

**Last Updated**: December 30, 2024
