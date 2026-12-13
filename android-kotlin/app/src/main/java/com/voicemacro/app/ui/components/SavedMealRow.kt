package com.voicemacro.app.ui.components

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.width
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.voicemacro.app.model.SavedMeal
import com.voicemacro.app.ui.theme.VmColors
import com.voicemacro.app.ui.theme.VmType

/** A Saved Staple. Tap "+ Log" to re-log it instantly, star it, or remove it. */
@Composable
fun SavedMealRow(
    meal: SavedMeal,
    detail: String,
    justLogged: Boolean,
    onRelog: () -> Unit,
    onToggleFavourite: () -> Unit,
    onDelete: () -> Unit,
    modifier: Modifier = Modifier,
) {
    VmCard(
        corner = 20.dp,
        contentPadding = PaddingValues(start = 6.dp, end = 12.dp, top = 10.dp, bottom = 10.dp),
        modifier = modifier.fillMaxWidth(),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(
                onClick = onToggleFavourite,
                modifier = Modifier.semantics {
                    contentDescription = if (meal.isFavourite) "Remove from favourites" else "Add to favourites"
                },
            ) {
                Text(
                    if (meal.isFavourite) "★" else "☆",
                    style = VmType.Heading,
                    color = if (meal.isFavourite) VmColors.Fat else VmColors.Muted,
                )
            }
            Column(Modifier.weight(1f)) {
                Text(meal.name, style = VmType.BodyStrong, color = VmColors.Ink, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(detail, style = VmType.Small, color = VmColors.Muted, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(
                    "Remove",
                    style = VmType.Caption,
                    color = VmColors.Muted,
                    modifier = Modifier.clickable(onClick = onDelete),
                )
            }
            Spacer(Modifier.width(8.dp))
            Pill(
                text = if (justLogged) "Logged ✓" else "+ Log",
                background = if (justLogged) VmColors.Brand100 else VmColors.Brand600,
                contentColor = if (justLogged) VmColors.Brand800 else VmColors.Surface,
                modifier = Modifier.clickable(enabled = !justLogged, onClick = onRelog),
            )
        }
    }
}
