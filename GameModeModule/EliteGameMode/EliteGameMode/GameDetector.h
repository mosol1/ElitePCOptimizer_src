#pragma once
#ifndef GAME_DETECTOR_H
#define GAME_DETECTOR_H

#include <unordered_map>
#include <string>

std::unordered_map<std::string, std::string> detect_installed_games();

#endif // GAME_DETECTOR_H
