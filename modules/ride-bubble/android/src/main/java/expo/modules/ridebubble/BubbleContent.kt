package expo.modules.ridebubble

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

class BubbleContent : Record {
  @Field
  var amount: String = ""

  @Field
  var detail: String? = null

  /** Read out by screen readers. */
  @Field
  var label: String = ""

  @Field
  var background: String = "#000000"

  @Field
  var amountColor: String = "#FFFFFF"

  @Field
  var detailColor: String = "#FFFFFF"

  /** Replaces the detail when updates stop coming. Missing when none are expected. */
  @Field
  var staleDetail: String? = null

  @Field
  var staleBackground: String = "#000000"

  @Field
  var border: String = "#FFFFFF"

  /** Whether the ride is paused, so the button always does what it says. */
  @Field
  var paused: Boolean = false

  /** Missing when the ride can only be resumed from the app. */
  @Field
  var pauseLabel: String? = null

  @Field
  var openLabel: String = ""

  @Field
  var buttonBackground: String = "#FFFFFF"

  @Field
  var buttonTextColor: String = "#000000"
}
