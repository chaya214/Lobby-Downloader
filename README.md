# Lobby Downloader - Desktop Application

A high-performance desktop application built with **Electron** for downloading and processing media files. This tool integrates advanced backend logic with a modern, user-friendly interface.

## Key Features
*   **Desktop-First Architecture**: Built using Electron.js to provide a native OS experience.
*   **Advanced Media Processing**: Seamless integration with `yt-dlp` and `FFmpeg` for high-quality video and audio extraction.
*   **Smart Connectivity**: Built-in automatic retry logic with proxy support to handle network restrictions and ensure consistent downloads.
*   **Real-time Feedback**: IPC (Inter-Process Communication) based progress tracking for a smooth UX.
*   **Format Flexibility**: Supports multiple resolutions (up to 4K) and formats (MP4/MP3).

## Technical Implementation
*   **Backend**: Node.js Child Processes (`spawn`) for executing external binaries.
*   **Frontend**: Modern CSS3 (Grid/Flexbox) with a responsive and accessible design.
*   **Deployment**: Configured with `electron-builder` for NSIS production-ready installers.
