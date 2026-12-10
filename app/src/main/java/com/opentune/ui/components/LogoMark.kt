package com.opentune.ui.components

import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.vector.PathParser

/**
 * The BlueTokai mark as path data in the launcher icon's 108 by 108 space,
 * the same shape as res/drawable/ic_launcher_foreground.xml, for drawing it
 * at any size (the opening animation zooms into it).
 */
internal const val MARK_VIEWPORT = 108f

internal val MARK_PATH_DATA: String =
    "M54.0,22.5C57.2,37.0 61.5,45.5 75.0,54.0C61.5,62.5 57.2,71.0 54.0,85.5C50.8,71.0 46.5,62.5 33.0,54.0C46.5,45.5 50.8,37.0 54.0,22.5Z" +
    "M30.2,34.8C31.6,33.6 33.6,34.8 32.8,36.8C29.8,43.4 28.8,48.8 28.8,54.0C28.8,59.2 29.8,64.6 32.8,71.2C33.6,73.2 31.6,74.4 30.2,73.2C24.4,68.0 21.6,61.2 21.6,54.0C21.6,46.8 24.4,40.0 30.2,34.8Z" +
    "M77.8,34.8C83.6,40.0 86.4,46.8 86.4,54.0C86.4,61.2 83.6,68.0 77.8,73.2C76.4,74.4 74.4,73.2 75.2,71.2C78.2,64.6 79.2,59.2 79.2,54.0C79.2,48.8 78.2,43.4 75.2,36.8C74.4,34.8 76.4,33.6 77.8,34.8Z"

/** The mark as a [Path] in [MARK_VIEWPORT] units. */
internal fun markPath(): Path = PathParser().parsePathString(MARK_PATH_DATA).toPath()
