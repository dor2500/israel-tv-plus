package com.israeltv.plus.ui.screens

import com.israeltv.plus.data.isKids

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.clickable
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material.icons.rounded.StarBorder
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDirection
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.media3.common.MediaItem
import androidx.media3.common.MimeTypes
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.datasource.DefaultHttpDataSource
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import androidx.media3.ui.AspectRatioFrameLayout
import androidx.media3.ui.PlayerView
import coil3.compose.AsyncImage
import com.israeltv.plus.R
import com.israeltv.plus.data.AppPrefs
import com.israeltv.plus.data.CatchupProgram
import com.israeltv.plus.data.CatchupRepository
import com.israeltv.plus.data.Channel
import com.israeltv.plus.data.ChannelData
import com.israeltv.plus.data.USER_AGENT
import com.israeltv.plus.data.playableUrl
import com.israeltv.plus.data.VodSeries
import com.israeltv.plus.ui.components.VodShelf
import com.israeltv.plus.ui.components.VodSeriesSheet
import com.israeltv.plus.data.shortCategory
import com.israeltv.plus.ui.components.BoldIcon
import com.israeltv.plus.ui.components.ChannelShelf
import com.israeltv.plus.ui.components.ContinueWatchingShelf
import com.israeltv.plus.ui.components.GlassIconButton
import com.israeltv.plus.ui.components.LocalPlayOrigin
import com.israeltv.plus.ui.components.ShelfSkeleton
import com.israeltv.plus.ui.components.cascadeIn
import com.israeltv.plus.ui.components.feedPadding
import com.israeltv.plus.ui.components.frostedGlass
import com.israeltv.plus.ui.components.glassShimmer
import com.israeltv.plus.ui.components.pressPhysics
import com.israeltv.plus.ui.components.rememberBitChordFlingBehavior
import com.israeltv.plus.ui.components.sharedContainer
import com.israeltv.plus.ui.theme.LocalDarkTheme
import com.israeltv.plus.ui.theme.LocalDimens
import kotlinx.coroutines.delay
import kotlin.math.abs

private val HeroShape = RoundedCornerShape(bottomStart = 28.dp, bottomEnd = 28.dp)
private val HeroHeight = 480.dp

/**
 * Home: one master LazyColumn - the full-bleed hero with parallax & graceful fallback, the "רק ישראלי" switch
 * directly below the hero, the 16:9 "המשך צפייה" row with bottom progress bars, favourites, then a carousel per category.
 * Scroll physics (fling, rubber-band overscroll) are completely untouched.
 */
@Composable
fun HomeScreen(
    data: ChannelData?,
    prefs: AppPrefs,
    listState: LazyListState,
    israeliOnly: Boolean,
    onIsraeliOnlyChange: (Boolean) -> Unit,
    onSwitchPositioned: (Offset) -> Unit,
    macroCategory: String?,
    logo: (Channel) -> String,
    subtitle: (Channel) -> String,
    onPlay: (Channel, List<Channel>) -> Unit,
    onInfo: (Channel) -> Unit,
    onSeeAll: (String) -> Unit,
    onSeeAllVod: (() -> Unit)? = null,
    onOpenWow: ((WowExperience) -> Unit)? = null,
) {
    val padding = feedPadding(withCategories = true)
    val isKids = prefs.isKids
    val rawCategories = data?.categories.orEmpty()
    val categories = if (isKids) {
        rawCategories.mapNotNull { cat ->
            val filtered = cat.channels.filter { it.isKids() }
            if (filtered.isNotEmpty()) cat.copy(channels = filtered) else null
        }
    } else rawCategories

    val israeliCategories = remember(categories) {
        categories.filter { category -> category.channels.any { it.categoryEn == "israel" } }
    }
    val pool = if (israeliOnly && !isKids) israeliCategories else categories
    val visibleCategories = if (macroCategory == null) pool else pool.filter { it.name == macroCategory }

    // Parallax offset derived from the LazyColumn's first item scroll position
    val heroScrollProvider = remember(listState) {
        { if (listState.firstVisibleItemIndex == 0) listState.firstVisibleItemScrollOffset.toFloat() else 900f }
    }
    var selectedVodSeries by remember { mutableStateOf<VodSeries?>(null) }
    val ctx = LocalContext.current
    var recentEpg by remember { mutableStateOf<Map<String, String>>(emptyMap()) }
    var liveNowItems by remember { mutableStateOf<List<Pair<Channel, CatchupProgram>>>(emptyList()) }
    val recentIds = prefs.recents
    LaunchedEffect(recentIds, data) {
        if (data == null) return@LaunchedEffect
        val resolved = mutableMapOf<String, String>()
        recentIds.take(12).forEach { id ->
            val ch = data.byId[id] ?: return@forEach
            val progs = runCatching { CatchupRepository.getProgramsForChannel(ctx, ch) }.getOrNull().orEmpty()
            val cur = progs.firstOrNull { it.isLiveNow }
            if (cur != null && cur.title.isNotBlank()) resolved[id] = cur.title
        }
        recentEpg = resolved
        // Load "On Air Now" live EPG snapshot for flagship Israeli channels
        val flagshipIds = listOf("kan11", "keshet12", "reshet13", "channel14", "i24news_he", "i24news", "sport5", "kan_educational", "channel9")
        val onAir = mutableListOf<Pair<Channel, CatchupProgram>>()
        val candidates = flagshipIds.mapNotNull { data.byId[it] }.ifEmpty {
            data.channels.filter { it.categoryEn == "israel" && !it.isRadio }.take(8)
        }
        candidates.forEach { ch ->
            val progs = runCatching { CatchupRepository.getProgramsForChannel(ctx, ch) }.getOrNull().orEmpty()
            val cur = progs.firstOrNull { it.isLiveNow }
            if (cur != null && cur.title.isNotBlank()) onAir.add(ch to cur)
        }
        liveNowItems = onAir
    }

    LazyColumn(
        Modifier.fillMaxSize(),
        state = listState,
        // Top clears the glass header; bottom keeps the last row and the "רק ישראלי" switch clear of the floating navbar
        contentPadding = padding,
        flingBehavior = rememberBitChordFlingBehavior(),
    ) {
        if (data == null) {
            item { Box(Modifier.bleedToTop(padding).padding(bottom = 28.dp).fillMaxWidth().height(HeroHeight).glassShimmer(HeroShape)) }
            items(4) { ShelfSkeleton() }
            return@LazyColumn
        }
        item(key = "hero") {
            val heroFeatured = if (prefs.isKids) {
                data.channels.filter { it.isKids() }.take(8)
            } else {
                data.featured
            }
            HeroPager(
                featured = heroFeatured,
                prefs = prefs,
                logo = logo,
                scrollOffsetProvider = heroScrollProvider,
                topInset = padding.calculateTopPadding(),
                onPlay = { onPlay(it, heroFeatured) },
                onInfo = onInfo,
                modifier = Modifier.bleedToTop(padding).cascadeIn(0),
            )
        }
        // Futuristic WOW Experiences Launchpad (Reels, 2x2 Command Wall, 3D Globe, Slot Jackpot)
        if (!isKids && macroCategory == null && onOpenWow != null) {
            item(key = "wow_launchpad") {
                WowLaunchpadStrip(onOpen = onOpenWow)
            }
        }
        // Quick TV Actions: "הפתע אותי" (Channel Roulette) + Live "משודר עכשיו" Strip
        item(key = "tv_quick_actions") {
            val roulettePool = remember(pool, data) {
                pool.flatMap { it.channels }.filter { !it.isRadio && it.url.isNotBlank() }.ifEmpty { data.channels }
            }
            Column(Modifier.fillMaxWidth().padding(bottom = 14.dp)) {
                Row(
                    Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 6.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Row(
                        Modifier
                            .clip(RoundedCornerShape(18.dp))
                            .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.18f))
                            .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.45f), RoundedCornerShape(18.dp))
                            .clickable {
                                if (roulettePool.isNotEmpty()) {
                                    val pick = roulettePool.random()
                                    onPlay(pick, roulettePool)
                                }
                            }
                            .padding(horizontal = 14.dp, vertical = 9.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Text("🎲", fontSize = 14.sp)
                        Text(
                            "הפתע אותי",
                            color = MaterialTheme.colorScheme.onSurface,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                        )
                    }
                    if (!isKids && onOpenWow != null) {
                        Row(
                            Modifier
                                .clip(RoundedCornerShape(18.dp))
                                .background(Color(0xFF0EA5E9).copy(alpha = 0.2f))
                                .border(1.dp, Color(0xFF38BDF8).copy(alpha = 0.55f), RoundedCornerShape(18.dp))
                                .clickable { onOpenWow(WowExperience.AI_CONCIERGE) }
                                .padding(horizontal = 13.dp, vertical = 9.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp),
                        ) {
                            Text("🤖", fontSize = 14.sp)
                            Text(
                                "שאל AI",
                                color = Color(0xFFE0F2FE),
                                fontSize = 13.sp,
                                fontWeight = FontWeight.ExtraBold,
                            )
                        }
                        Row(
                            Modifier
                                .clip(RoundedCornerShape(18.dp))
                                .background(Color(0xFF10B981).copy(alpha = 0.2f))
                                .border(1.dp, Color(0xFF34D399).copy(alpha = 0.55f), RoundedCornerShape(18.dp))
                                .clickable {
                                    val hr = java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY)
                                    val aiPool = roulettePool.filter {
                                        val hay = "${it.category} ${it.name} ${it.id}".lowercase()
                                        when {
                                            hr in 17..23 -> it.country == "IL" || "sport" in hay || "ספורט" in hay
                                            hr in 6..11 -> it.country == "IL" || "חדשות" in hay || "ילדים" in hay
                                            else -> "סרט" in hay || "מוזיקה" in hay || it.country == "IL"
                                        }
                                    }.ifEmpty { roulettePool }
                                    if (aiPool.isNotEmpty()) onPlay(aiPool.random(), aiPool)
                                }
                                .padding(horizontal = 12.dp, vertical = 9.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp),
                        ) {
                            Text("⚡", fontSize = 14.sp)
                            Text(
                                "זפזופ AI",
                                color = Color(0xFFA7F3D0),
                                fontSize = 13.sp,
                                fontWeight = FontWeight.ExtraBold,
                            )
                        }
                    }
                    if (liveNowItems.isNotEmpty()) {
                        Text(
                            "🔴 משודר עכשיו (${liveNowItems.size})",
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium,
                        )
                    }
                }
                if (liveNowItems.isNotEmpty() && !isKids && macroCategory == null) {
                    Spacer(Modifier.height(6.dp))
                    LazyRow(
                        contentPadding = PaddingValues(horizontal = 16.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        items(liveNowItems, key = { it.first.id }) { (ch, prog) ->
                            val nowMs = System.currentTimeMillis()
                            val totalMs = (prog.endMs - prog.startMs).coerceAtLeast(1L)
                            val frac = ((nowMs - prog.startMs).toFloat() / totalMs.toFloat()).coerceIn(0f, 1f)
                            Column(
                                Modifier
                                    .width(196.dp)
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.42f))
                                    .border(1.dp, Color.White.copy(alpha = 0.08f), RoundedCornerShape(14.dp))
                                    .clickable { onPlay(ch, liveNowItems.map { it.first }) }
                                    .padding(11.dp),
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Box(Modifier.size(7.dp).clip(CircleShape).background(Color(0xFFEF4444)))
                                    Text(
                                        ch.name,
                                        color = MaterialTheme.colorScheme.primary,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                }
                                Spacer(Modifier.height(4.dp))
                                Text(
                                    prog.title,
                                    color = MaterialTheme.colorScheme.onSurface,
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                Spacer(Modifier.height(8.dp))
                                Box(
                                    Modifier
                                        .fillMaxWidth()
                                        .height(3.dp)
                                        .clip(RoundedCornerShape(2.dp))
                                        .background(Color.White.copy(alpha = 0.14f)),
                                ) {
                                    Box(
                                        Modifier
                                            .fillMaxWidth(frac)
                                            .fillMaxHeight()
                                            .background(Color(0xFFEF4444)),
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
        // The "רק ישראלי" chip docks into the trailing edge of the Israeli shelf header (else the first shelf)
        val israeliKey = visibleCategories.firstOrNull { "ישראל" in it.name }?.key
        val chipOnCategory = israeliKey != null
        val filterChip: @Composable () -> Unit = {
            IsraeliOnlyChip(israeliOnly, onIsraeliOnlyChange, onSwitchPositioned)
        }
        var row = 1
        val recent = prefs.recents.mapNotNull { data.byId[it] }
        if (recent.isNotEmpty()) {
            val i = row++
            item(key = "recent") {
                ContinueWatchingShelf(
                    title = "המשך צפייה",
                    channels = recent,
                    logo = logo,
                    subtitle = subtitle,
                    onPlay = { onPlay(it, recent) },
                    headerTrailing = if (!chipOnCategory) filterChip else null,
                    epgProgram = { ch -> recentEpg[ch.id] },
                    modifier = Modifier.cascadeIn(i),
                )
            }
        }
        val favs = prefs.favorites.mapNotNull { data.byId[it] }
        if (favs.isNotEmpty()) {
            val i = row++
            item(key = "favs") {
                ChannelShelf(
                    title = "הרשימה שלי",
                    channels = favs,
                    logo = logo,
                    subtitle = subtitle,
                    onPlay = { onPlay(it, favs) },
                    headerTrailing = if (!chipOnCategory && recent.isEmpty()) filterChip else null,
                    modifier = Modifier.cascadeIn(i),
                )
            }
        }
        val vodList = data.vod
        if (vodList.isNotEmpty() && !isKids && macroCategory == null) {
            val i = row++
            item(key = "vod_shelf") {
                VodShelf(
                    title = "סדרות VOD ישראליות",
                    seriesList = vodList,
                    onSeriesClick = { selectedVodSeries = it },
                    onSeeAll = onSeeAllVod,
                    modifier = Modifier.cascadeIn(i),
                )
            }
        }
        if (visibleCategories.isEmpty()) {
            item(key = "empty") {
                Box(Modifier.padding(horizontal = 16.dp)) { filterChip() }
                Text(
                    if (israeliOnly) "אין קטגוריה כזו בתוכן הישראלי" else "אין קטגוריה כזו",
                    Modifier.fillMaxWidth().padding(horizontal = 24.dp, vertical = 24.dp),
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Light,
                )
            }
        }
        visibleCategories.forEach { cat ->
            val i = row++
            item(key = "cat:" + cat.key) {
                ChannelShelf(
                    cat.name, cat.channels.take(24), logo, subtitle, { onPlay(it, cat.channels) },
                    count = cat.channels.size, onSeeAll = { onSeeAll(cat.key) }, modifier = Modifier.cascadeIn(i),
                    headerTrailing = when {
                        cat.key == israeliKey -> filterChip
                        !chipOnCategory && recent.isEmpty() && favs.isEmpty() && cat === visibleCategories.first() -> filterChip
                        else -> null
                    },
                )
            }
        }
    }
    selectedVodSeries?.let { series ->
        VodSeriesSheet(
            series = series,
            onPlayEpisode = { ep ->
                val ch = ep.toChannel(series)
                val playlist = series.episodes.map { it.toChannel(series) }
                onPlay(ch, playlist)
                selectedVodSeries = null
            },
            onDismiss = { selectedVodSeries = null }
        )
    }
}

/**
 * The hero starts at the very top of the screen, behind the status bar and the glass header: it is laid out
 * [padding]'s top inset higher than the LazyColumn puts it (the list itself keeps its contentPadding).
 */
private fun Modifier.bleedToTop(padding: PaddingValues): Modifier = layout { measurable, constraints ->
    val top = padding.calculateTopPadding().roundToPx()
    val placeable = measurable.measure(constraints)
    layout(placeable.width, (placeable.height - top).coerceAtLeast(0)) { placeable.place(0, -top) }
}

/**
 * "רק ישראלי" native out-of-the-box Material You (Material 3) Switch component.
 * Uses the standard native M3 Switch behavior without altering or overriding its internal animations or physics.
 */
@Composable
internal fun IsraeliOnlySwitch(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    onPositioned: (Offset) -> Unit,
    modifier: Modifier = Modifier,
) {
    val scheme = MaterialTheme.colorScheme
    Row(
        modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            "רק ישראלי",
            fontSize = 14.sp,
            fontWeight = FontWeight.SemiBold,
            color = scheme.onSurface,
        )
        Switch(
            checked = checked,
            onCheckedChange = onCheckedChange,
            modifier = Modifier.onGloballyPositioned { onPositioned(it.boundsInRoot().center) },
        )
    }
}

/** Compact end-action chip: label and the native M3 Switch in one tonal pill (keeps the overlay anchor callback). */
@Composable
internal fun IsraeliOnlyChip(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    onPositioned: (Offset) -> Unit,
) {
    val scheme = MaterialTheme.colorScheme
    Row(
        Modifier
            .height(32.dp)
            .clip(RoundedCornerShape(16.dp))
            .background(scheme.secondaryContainer.copy(alpha = 0.55f))
            .padding(start = 12.dp, end = 4.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text("רק ישראלי", fontSize = 12.sp, fontWeight = FontWeight.Medium, color = scheme.onSecondaryContainer)
        Box(Modifier.size(width = 40.dp, height = 24.dp), contentAlignment = Alignment.Center) {
            Switch(
                checked = checked,
                onCheckedChange = onCheckedChange,
                modifier = Modifier.requiredSize(52.dp, 32.dp).scale(0.72f).onGloballyPositioned { onPositioned(it.boundsInRoot().center) },
            )
        }
    }
}

@Composable
private fun HeroPager(
    featured: List<Channel>,
    prefs: AppPrefs,
    logo: (Channel) -> String,
    scrollOffsetProvider: () -> Float,
    topInset: androidx.compose.ui.unit.Dp,
    onPlay: (Channel) -> Unit,
    onInfo: (Channel) -> Unit,
    modifier: Modifier = Modifier,
) {
    if (featured.isEmpty()) return
    val pager = rememberPagerState { featured.size }
    LaunchedEffect(pager.settledPage, pager.isScrollInProgress) {
        if (pager.isScrollInProgress) return@LaunchedEffect
        delay(8000)
        if (scrollOffsetProvider() < 250f) {
            pager.animateScrollToPage((pager.currentPage + 1) % featured.size)
        }
    }
    Box(modifier.padding(bottom = 8.dp)) {
        HorizontalPager(pager, key = { featured[it].id }) { page ->
            val ch = featured[page]
            HeroPage(
                ch = ch,
                logo = logo(ch),
                favorite = prefs.isFavorite(ch.id),
                playBackground = page == pager.settledPage,
                scrollOffsetProvider = scrollOffsetProvider,
                topInset = topInset,
                onPlay = onPlay,
                onInfo = onInfo,
                onFavorite = { prefs.toggleFavorite(ch.id) },
            )
        }
        // Capsule page indicator: the active dot stretches to 24 dp
        Row(
            Modifier.align(Alignment.BottomCenter).padding(bottom = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            repeat(featured.size) { i ->
                val on = i == pager.currentPage
                val w by animateDpAsState(if (on) 32.dp else 8.dp, spring(Spring.DampingRatioMediumBouncy, Spring.StiffnessMediumLow), label = "dot")
                Box(
                    Modifier
                        .height(8.dp)
                        .width(w)
                        .clip(RoundedCornerShape(50))
                        .background(MaterialTheme.colorScheme.onSurface.copy(alpha = if (on) 1f else 0.3f))
                )
            }
        }
    }
}

/**
 * Lifecycle-scoped, TextureView-backed muted Media3 HLS background player with RESIZE_MODE_ZOOM.
 * Resolves [playableUrl] off the UI thread and reports [onFirstFrame] and [onError] so the Hero can gracefully
 * display a blurred static poster while buffering or if the stream fails.
 */
@Composable
private fun MutedHeroHls(
    channel: Channel,
    scrollOffsetProvider: () -> Float,
    onFirstFrame: () -> Unit,
    onError: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val lifecycle = LocalLifecycleOwner.current.lifecycle

    val player = remember(context) {
        val http = DefaultHttpDataSource.Factory()
            .setUserAgent(USER_AGENT)
            .setDefaultRequestProperties(mapOf("Referer" to "https://stmify.com/"))
            .setAllowCrossProtocolRedirects(true)
            .setConnectTimeoutMs(10_000)
            .setReadTimeoutMs(12_000)
        ExoPlayer.Builder(context)
            .setMediaSourceFactory(DefaultMediaSourceFactory(http))
            .build()
            .apply {
                repeatMode = Player.REPEAT_MODE_ONE
                volume = 0f
            }
    }

    val isScrolledAway = scrollOffsetProvider() > 480f
    LaunchedEffect(isScrolledAway, player) {
        if (isScrolledAway) {
            player.pause()
        } else {
            player.volume = 0f
            player.play()
        }
    }

    val candidates = remember(channel.id, channel.url, channel.fallbackUrls, channel.backups) { channel.allCandidateUrls() }
    var sourceIndex by remember(channel.id) { mutableIntStateOf(0) }

    DisposableEffect(player, lifecycle, candidates) {
        val listener = object : Player.Listener {
            override fun onRenderedFirstFrame() {
                onFirstFrame()
            }
            override fun onPlayerError(error: PlaybackException) {
                if (sourceIndex + 1 < candidates.size) {
                    sourceIndex += 1
                } else {
                    onError()
                }
            }
        }
        val lifecycleObserver = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_STOP -> player.pause()
                Lifecycle.Event.ON_START -> {
                    player.volume = 0f
                    player.play()
                }
                else -> Unit
            }
        }
        player.addListener(listener)
        lifecycle.addObserver(lifecycleObserver)
        onDispose {
            lifecycle.removeObserver(lifecycleObserver)
            player.removeListener(listener)
        }
    }

    DisposableEffect(player) {
        onDispose {
            player.release()
        }
    }

    LaunchedEffect(channel.id, sourceIndex, player) {
        val rawCandidate = candidates.getOrElse(sourceIndex) { channel.url }
        val resolvedUrl = runCatching { playableUrl(rawCandidate, channel.auth) }.getOrNull()
        if (resolvedUrl.isNullOrBlank()) {
            if (sourceIndex + 1 < candidates.size) {
                sourceIndex += 1
            } else {
                onError()
            }
            return@LaunchedEffect
        }
        val item = MediaItem.Builder()
            .setUri(resolvedUrl)
            .setMimeType(MimeTypes.APPLICATION_M3U8)
            .build()
        player.setMediaItem(item)
        player.volume = 0f
        player.prepare()
        player.playWhenReady = true
    }

    AndroidView(
        modifier = modifier.fillMaxSize(),
        factory = { ctx ->
            (LayoutInflater.from(ctx).inflate(R.layout.hero_player_view, null, false) as PlayerView).apply {
                useController = false
                resizeMode = AspectRatioFrameLayout.RESIZE_MODE_ZOOM
                setShutterBackgroundColor(android.graphics.Color.TRANSPARENT)
                this.player = player
                layoutParams = ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT,
                )
            }
        },
        update = { view ->
            view.resizeMode = AspectRatioFrameLayout.RESIZE_MODE_ZOOM
            if (view.player !== player) view.player = player
        },
        onRelease = { view ->
            view.player = null
        },
    )
}

/**
 * Computes dominant saturated ambient glow colors for a channel poster/stream,
 * preserving the signature crimson/red Hero tint overlay alongside dynamic accents.
 */
private fun dominantHeroGlowColors(ch: Channel, schemePrimary: Color): Pair<Color, Color> {
    val id = ch.id.lowercase()
    return when {
        "kan" in id || "11" in id -> Color(0xFFE11D48) to Color(0xFF0EA5E9)
        "keshet" in id || "12" in id -> Color(0xFFE11D48) to Color(0xFFF59E0B)
        "reshet" in id || "13" in id -> Color(0xFFE11D48) to Color(0xFF3B82F6)
        "14" in id || "now14" in id -> Color(0xFFE11D48) to Color(0xFF9F1239)
        "i24" in id || "news" in id -> Color(0xFFE11D48) to Color(0xFF0284C7)
        "sport" in id || ch.categoryEn == "sports" -> Color(0xFFE11D48) to Color(0xFF10B981)
        else -> Color(0xFFE11D48) to schemePrimary
    }
}

/**
 * High-quality static hero fallback backdrop with a dynamic ambient color glow and slight blur.
 */
@Composable
private fun HeroStaticFallbackPoster(
    ch: Channel,
    logo: String,
    topInset: androidx.compose.ui.unit.Dp,
    modifier: Modifier = Modifier,
) {
    val scheme = MaterialTheme.colorScheme
    val (glowA, glowB) = remember(ch.id, scheme.primary) { dominantHeroGlowColors(ch, scheme.primary) }
    Box(
        modifier
            .fillMaxSize()
            .background(
                Brush.linearGradient(
                    listOf(
                        Color(0xFF060812),
                        glowA.copy(alpha = 0.34f),
                        glowB.copy(alpha = 0.24f),
                        Color(0xFF05070E),
                    )
                )
            )
    ) {
        Box(
            Modifier
                .fillMaxSize()
                .background(
                    Brush.radialGradient(
                        listOf(
                            glowA.copy(alpha = 0.26f),
                            glowB.copy(alpha = 0.14f),
                            Color.Transparent,
                        )
                    )
                )
        )
    }
}

/**
 * The Kan Box / Apple TV+ hero:
 * - Heavily blurred dynamic Hero Ambient Glow matching dominant poster/channel colors behind the Hero preview video.
 * - Parallax scroll effect on the backdrop.
 * - Seamless TextureView-backed ExoPlayer (RESIZE_MODE_ZOOM) with graceful fallback to a blurred static poster.
 * - Ultra-thin bordered glass badges for FHD/Live (no solid chunky pills, no red dot emoji).
 * - Scaled-down interactive buttons with shape-morphing press physics.
 */
@Composable
private fun HeroPage(
    ch: Channel,
    logo: String,
    favorite: Boolean,
    playBackground: Boolean,
    scrollOffsetProvider: () -> Float,
    topInset: androidx.compose.ui.unit.Dp,
    onPlay: (Channel) -> Unit,
    onInfo: (Channel) -> Unit,
    onFavorite: () -> Unit,
) {
    val scheme = MaterialTheme.colorScheme
    val dark = LocalDarkTheme.current
    val haptic = LocalHapticFeedback.current
    val origin = LocalPlayOrigin.current
    val key = "hero:${ch.id}"
    val quality = ch.badge.ifBlank { if (ch.isRadio) "רדיו" else "FHD" }
    val where = if (ch.categoryEn == "israel") "ערוצי ישראל" else shortCategory(ch.category)
    val (glowPrimary, glowSecondary) = remember(ch.id, scheme.primary) { dominantHeroGlowColors(ch, scheme.primary) }
    val d = LocalDimens.current
    // 82% of the viewport, within 360-760 dp
    val heroHeight = HeroHeight

    var videoReady by remember(ch.id, playBackground) { mutableStateOf(false) }
    var videoFailed by remember(ch.id, playBackground) { mutableStateOf(false) }
    val videoAlpha by animateFloatAsState(
        targetValue = if (videoReady && !videoFailed) 1f else 0f,
        animationSpec = tween(420),
        label = "heroVideoAlpha",
    )

    Box(
        Modifier
            .fillMaxWidth()
            .height(heroHeight)
            .sharedContainer(key, HeroShape)
            .clip(HeroShape)
            .background(scheme.background)
    ) {
        // Dynamic color Ambient Glow behind the Hero preview video (smooth radial gradient)
        Box(
            Modifier
                .fillMaxSize()
                .background(
                    Brush.radialGradient(
                        colors = listOf(
                            glowPrimary.copy(alpha = 0.56f),
                            glowSecondary.copy(alpha = 0.34f),
                            Color.Transparent,
                        ),
                        radius = 950f,
                    )
                )
        )

        // Parallax backdrop container (both fallback poster and live video move with parallax)
        Box(
            Modifier
                .fillMaxSize()
                .graphicsLayer {
                    val offset = scrollOffsetProvider()
                    translationY = offset * 0.42f
                    val s = 1f + (offset / 2400f).coerceIn(0f, 0.10f)
                    scaleX = s
                    scaleY = s
                }
        ) {
            // Graceful degradation: static hero poster shown while buffering or if video fails
            HeroStaticFallbackPoster(ch = ch, logo = logo, topInset = topInset)

            if (playBackground && !videoFailed && !ch.isRadio && (ch.url.contains(".m3u8", ignoreCase = true) || ch.auth == "mako")) {
                Box(
                    Modifier
                        .fillMaxSize()
                        .graphicsLayer { alpha = videoAlpha }
                ) {
                    MutedHeroHls(
                        channel = ch,
                        scrollOffsetProvider = scrollOffsetProvider,
                        onFirstFrame = { videoReady = true },
                        onError = { videoFailed = true },
                        modifier = Modifier.fillMaxSize(),
                    )
                    // Seamless Transition: ambient color glow + soft bottom edge fade
                    Box(
                        Modifier
                            .align(Alignment.BottomCenter)
                            .fillMaxWidth()
                            .height(144.dp)
                            .background(
                                Brush.verticalGradient(
                                    0f to Color.Transparent,
                                    0.45f to glowPrimary.copy(alpha = 0.22f),
                                    0.82f to scheme.surfaceContainerLowest.copy(alpha = 0.72f),
                                    1f to scheme.surfaceContainerLowest.copy(alpha = 0.94f),
                                )
                            )
                    )
                }
            }
        }

        // Strong dark gradient scrim so cropped/bright video or watermarks never clash behind title text
        Box(
            Modifier.fillMaxSize().background(
                Brush.verticalGradient(
                    colorStops = arrayOf(
                        0.00f to Color.Black.copy(alpha = 0.35f),
                        0.38f to scheme.background.copy(alpha = 0.52f),
                        0.72f to scheme.background.copy(alpha = 0.90f),
                        1.00f to scheme.background,
                    )
                )
            )
        )
        Box(
            Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .height(d.heroBottomFade)
                .background(Brush.verticalGradient(listOf(scheme.background.copy(alpha = 0f), scheme.background)))
        )
        // Strong scrim over the bottom 40% so logo and buttons never clash with the video
        Box(
            Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .fillMaxHeight(0.4f)
                .background(Brush.verticalGradient(listOf(Color.Transparent, scheme.background.copy(alpha = 0.4f), scheme.background.copy(alpha = 0.9f))))
        )

        Column(
            // Centred in the space below the glass header, with room for the page dots underneath
            Modifier
                .align(Alignment.Center)
                .widthIn(max = d.heroContentMaxWidth)
                .fillMaxWidth()
                .padding(top = topInset + 8.dp, start = d.heroContentPadding, end = d.heroContentPadding, bottom = 28.dp)
                .graphicsLayer {
                    val offset = scrollOffsetProvider()
                    alpha = (1f - (offset / 260f)).coerceIn(0f, 1f)
                },
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
        ) {
            Box(
                Modifier.fillMaxWidth(0.72f).aspectRatio(2.6f),
                contentAlignment = Alignment.Center,
            ) {
                Box(
                    Modifier
                        .size(width = 180.dp, height = 80.dp)
                        .background(
                            Brush.radialGradient(
                                listOf(
                                    glowPrimary.copy(alpha = 0.38f),
                                    Color.White.copy(alpha = if (dark) 0.22f else 0.45f),
                                    Color.Transparent,
                                )
                            )
                        )
                )
                if (logo.isNotEmpty()) {
                    AsyncImage(
                        model = logo,
                        contentDescription = ch.name,
                        modifier = Modifier
                            .fillMaxSize(),
                        contentScale = ContentScale.Fit,
                    )
                } else {
                    Text(ch.name, style = MaterialTheme.typography.headlineMedium, color = scheme.onSurface, maxLines = 2)
                }
            }
            Spacer(Modifier.height(16.dp))
            HeroMetadata(quality, where)
            if (logo.isEmpty()) {
                Spacer(Modifier.height(4.dp))
                Text(ch.name, style = MaterialTheme.typography.titleLarge, color = scheme.onSurface, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
            Spacer(Modifier.height(16.dp))
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                GlassIconButton(
                    if (favorite) Icons.Rounded.Star else Icons.Rounded.StarBorder, "שמור", onFavorite, size = 48.dp,
                    tint = scheme.onSurface.copy(alpha = 0.14f), iconTint = if (favorite) Color(0xFFFFD54F) else scheme.onSurface,
                )
                val playInteraction = remember { MutableInteractionSource() }
                val playPressed by playInteraction.collectIsPressedAsState()
                val playCorner by animateDpAsState(
                    targetValue = if (playPressed) 16.dp else 40.dp,
                    animationSpec = spring(dampingRatio = 0.56f, stiffness = Spring.StiffnessMedium),
                    label = "heroPlayMorph",
                )
                val playShape = RoundedCornerShape(playCorner)
                Button(
                    onClick = {
                        haptic.performHapticFeedback(HapticFeedbackType.Confirm)
                        origin.key = key
                        onPlay(ch)
                    },
                    interactionSource = playInteraction,
                    shape = playShape,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (dark) Color.White else scheme.onSurface,
                        contentColor = if (dark) Color.Black else scheme.surface,
                    ),
                    contentPadding = PaddingValues(horizontal = 28.dp, vertical = 12.dp),
                    modifier = Modifier
                        .height(48.dp)
                        .pressPhysics(playInteraction, tilt = false, glowShape = playShape),
                ) {
                    Icon(Icons.Rounded.PlayArrow, null, Modifier.size(20.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("צפייה", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                }
                GlassIconButton(
                    Icons.Rounded.Info, "מידע", { onInfo(ch) }, size = 48.dp,
                    tint = scheme.onSurface.copy(alpha = 0.14f), iconTint = scheme.onSurface,
                )
            }
        }
    }
}

/**
 * Ultra-thin bordered glass badges for FHD/Live and category.
 * Strictly no solid chunky pills and no red dot emoji.
 */
@Composable
private fun HeroMetadata(quality: String, where: String) {
    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
        ) {
            HeroGlassBadge(quality)
            HeroGlassBadge(where)
            HeroGlassBadge("Live", highlight = true)
        }
    }
}

@Composable
private fun HeroGlassBadge(text: String, highlight: Boolean = false) {
    val badgeShape = RoundedCornerShape(6.dp)
    Box(
        Modifier
            .clip(badgeShape)
            .background(Color.White.copy(alpha = if (highlight) 0.10f else 0.06f))
            .border(
                width = 0.75.dp,
                color = Color.White.copy(alpha = if (highlight) 0.42f else 0.26f),
                shape = badgeShape,
            )
            .padding(horizontal = 8.dp, vertical = 2.5.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text,
            color = MaterialTheme.colorScheme.onSurface.copy(alpha = if (highlight) 0.98f else 0.86f),
            fontSize = 11.sp,
            fontWeight = if (highlight) FontWeight.SemiBold else FontWeight.Medium,
            letterSpacing = 0.2.sp,
            maxLines = 1,
            style = TextStyle(textDirection = TextDirection.Ltr),
        )
    }
}
