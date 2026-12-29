import XCTest

// Start on the normal homepage in portrait Safari on an iPhone 17 simulator.
final class Probe: XCTestCase {
    func testTrip() {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
        app.activate()
        func point(_ x: CGFloat, _ y: CGFloat) -> XCUICoordinate {
            app.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y))
        }
        func shot(_ name: String) {
            sleep(1)
            let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            attachment.name = name
            attachment.lifetime = .keepAlways
            add(attachment)
        }
        func expectGate(_ label: String) {
            XCTAssertTrue(app.buttons[label].waitForExistence(timeout: 4))
        }
        shot("start")
        let hero = app.images.matching(NSPredicate(format: "label CONTAINS %@", "Captain")).firstMatch
        XCTAssertTrue(hero.waitForExistence(timeout: 4))
        let barrier = app.buttons.matching(NSPredicate(format:"label IN %@", ["GARDEN","ENTER"])).firstMatch
        // iPhone 17 portrait Safari: content starts at 62pt. The bottom
        // bar occupies 98pt expanded and 58pt collapsed on iOS 27.3.
        var bottom: CGFloat = 98
        func relativeX() -> CGFloat {
            let view = app.webViews.firstMatch.frame
            let frame = hero.frame
            XCTAssertEqual(frame.midY, (view.height + 62 - bottom) / 2, accuracy: 2)
            XCTAssertEqual(frame.midX, view.midX, accuracy: 2)
            return frame.midX - barrier.frame.midX
        }
        let start = relativeX()
        let before = barrier.frame.midY - hero.frame.midY
        // Drag left from the solar panels, then right from the player.
        point(0.69, 0.45).press(forDuration: 0.08, thenDragTo: point(0.35, 0.45))
        shot("spawnRight")
        XCTAssertGreaterThan(relativeX(), start + 10)
        let player = hero.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
        player.press(forDuration: 0.08, thenDragTo: player.withOffset(CGVector(dx: 110, dy: 0)))
        shot("spawnLeft")
        XCTAssertLessThan(relativeX(), start - 15)
        expectGate("GARDEN")
        point(0.30, 0.5).press(forDuration: 0.08, thenDragTo: point(0.21, 0.5))
        shot("center")
        XCTAssertEqual(relativeX(), start, accuracy: 2)
        point(0.55, 0.69).press(forDuration: 0.06, thenDragTo: point(0.55, 0.3))
        shot("south")
        bottom = 58
        XCTAssertEqual(relativeX(), start, accuracy: 2)
        XCTAssertLessThan(barrier.frame.midY - hero.frame.midY, before - 100)
        expectGate("GARDEN")
        point(0.55, 0.5).press(forDuration: 0.06, thenDragTo: point(0.88, 0.5))
        shot("west")
        XCTAssertLessThan(relativeX(), start - 40)
        expectGate("ENTER")
        point(0.65, 0.5).press(forDuration: 0.06, thenDragTo: point(0.39, 0.5))
        shot("east")
        XCTAssertEqual(relativeX(), start, accuracy: 2)
        expectGate("GARDEN")
        point(0.55, 0.55).press(forDuration: 0.08, thenDragTo: point(0.88, 0.55))
        shot("djwest")
        XCTAssertLessThan(relativeX(), start - 40)
        expectGate("ENTER")
        app.buttons["ENTER"].tap()
        shot("garden")
        let back = app.links.matching(NSPredicate(format: "label CONTAINS %@", "Back to Open Freq")).firstMatch
        XCTAssertTrue(back.waitForExistence(timeout: 4))
        back.tap()
        shot("return")
        bottom = 98
        XCTAssertEqual(relativeX(), start, accuracy: 2)
        expectGate("GARDEN")
        point(0.55, 0.5).press(forDuration: 0.08, thenDragTo: point(0.88, 0.5))
        shot("again")
        XCTAssertLessThan(relativeX(), start - 40)
        expectGate("ENTER")
    }
}
