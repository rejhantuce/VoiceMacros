package com.voicemacro.app.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.voicemacro.app.ui.theme.VmColors

/** White rounded card with a hairline border, the app's main container. */
@Composable
fun VmCard(
    modifier: Modifier = Modifier,
    corner: Dp = 24.dp,
    borderColor: Color = VmColors.Line,
    borderWidth: Dp = 1.dp,
    contentPadding: PaddingValues = PaddingValues(20.dp),
    content: @Composable ColumnScope.() -> Unit,
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(corner),
        color = VmColors.Surface,
        border = BorderStroke(borderWidth, borderColor),
    ) {
        Column(modifier = Modifier.padding(contentPadding), content = content)
    }
}
