#!/bin/bash
echo "Enabling unsigned CEP extensions (PlayerDebugMode)..."
defaults write com.adobe.CSXS.9  PlayerDebugMode 1
defaults write com.adobe.CSXS.10 PlayerDebugMode 1
defaults write com.adobe.CSXS.11 PlayerDebugMode 1
defaults write com.adobe.CSXS.12 PlayerDebugMode 1
echo ""
echo "Done! Ab 'Stash' folder ko yahan copy karo:"
echo "~/Library/Application Support/Adobe/CEP/extensions/"
echo "Phir After Effects restart karo -> Window -> Extensions -> Stash"
